/* 台灣 26 位 BOSS 52 招技能特效（Codex 1218 美術原稿 fourhub show.html＋props.js 移植；T1218aa）
   遊戲端：drawTele 畫完預警後 TWFX.draw；預警結束 TWFX.fin；每格 TWFX.fins；音效 TWFX.snd(Web Audio 合成，不需音檔) */
(function(){'use strict';
const P=[["ff942b","○",230,"sine",-2,0],["ff593a","♨",340,"triangle",-2,0],["ffee99","✦",590,"triangle",1,3],["ffaa36","⬡",190,"square",0,2],["b6ff65","☁",145,"sine",0,2],["74edac","✣",310,"sawtooth",3,5],["89db59","枝",112,"triangle",3,5],["c4ff73","木",160,"sine",0,2],["36cfff","爪",140,"triangle",3,5],["56edff","◎",282,"sine",0,2],["868cff","滴",320,"sawtooth",2,4],["565dff","◆",195,"sawtooth",-1,1],["eec899","●",180,"sine",-1,1],["ffd6aa","║",325,"square",1,3],["98ecff","◇",525,"sine",0,2],["c2cfff","◈",655,"triangle",1,3],["ff86db","✳",780,"square",-2,0],["e2fcff","ϟ",365,"sawtooth",3,5],["cba287","▲",84,"triangle",-1,1],["e8d8bf","岩",100,"sawtooth",-1,1],["ffaf63","灯",390,"sine",-2,0],["99f8ff","火",212,"sine",0,2],["ff8866","☼",182,"square",3,5],["ff5136","◉",102,"sine",0,2],["ffca55","◆",320,"triangle",2,4],["ffe48a","✹",116,"sawtooth",1,3],["ff8055","⬤",82,"triangle",2,4],["ffad68","✸",97,"square",-1,1],["88bacd","▣",122,"sawtooth",-1,1],["ffc342","⊕",246,"square",0,2],["fff79a","◀",520,"triangle",1,3],["58c6ff","╱",202,"sawtooth",2,4],["bde0ca","▰",136,"triangle",1,3],["eee7dd","鱗",164,"triangle",0,2],["b0ff66","↑",390,"triangle",-2,0],["64ef96","⬡",190,"sine",0,2],["71fff1","♥",375,"sine",3,5],["52bfff","╳",215,"square",0,2],["ffd37e","≋",146,"sawtooth",3,5],["9dffda","✥",270,"triangle",0,2],["ff9b35","☀",432,"sawtooth",1,3],["ffdd44","◎",216,"sine",0,2],["47bfff","≈",124,"triangle",3,5],["70f5ff","川",175,"sawtooth",-1,1],["e9a357","✹",64,"triangle",0,2],["f58345","▲",90,"triangle",-2,0],["d3ff4a","✶",410,"square",2,4],["aa67ff","※",185,"sawtooth",0,2],["beb4ff","◌",265,"sine",0,2],["8fd7ff","霧",475,"sine",3,5],["548aff","∿",95,"sawtooth",3,5],["89efff","浪",152,"triangle",3,5]];
const ICO=['M-32 -10Q-25 35 0 30Q25 35 32 -10ZM-15 -15q-12 -8 0 -20M5 -15q12 -8 0 -22','M-30 25V-8H30V25ZM0 -8V-28M-20 -28H20M-33 4H33','M-33 15L-23 -17L20 -24L33 10L-10 26ZM-23 -17L-10 26M-16 -3L25 -10','M-30 0L-15 -28H15L30 0L15 28H-15ZM5 -28L-8 -6L6 3L-7 28','M-24 16C-55 -6 -23 -25 -14 -13C-6 -46 30 -29 24 -6C50 0 25 24 9 16Z','M0 0Q-42 -12 -14 -30Q6 -39 0 0Q37 -26 32 3Q31 23 0 0Q6 41 -18 28Q-34 14 0 0','M0 -30V0L-30 26M0 0L30 26M0 0V32M-15 13L-30 8M15 13L32 4','M0 34V-6M-27 4L0 -32L27 4ZM-16 6L-30 20H30L16 6','M-30 30C20 2 -32 -45 20 -28C48 -16 9 9 8 -13C-16 -3 28 16 6 32Z','M0 0C23 -26 29 23 -5 21S-39 -34 15 -30Q33 -27 36 -9','M0 -35Q-50 27 0 30Q50 27 0 -35ZM-11 4Q-15 16 0 18','M-30 -21H30L19 30H-19ZM-25 0Q0 -15 25 0','M-21 0a21 21 0 1 0 42 0a21 21 0 1 0 -42 0M-12 -5L-6 -11','M-17 31L2 -19L26 -31L31 -20L12 -10L-3 35Z','M-35 0Q0 -32 35 0Q0 32 -35 0ZM-20 22H20M-10 31H10','M0 -33A24 27 0 1 0 1 -33M0 21V35M-12 3L7 -18M0 7L11 -5','M0 -34V34M-34 0H34M-24 -24L24 24M-24 24L24 -24','M7 -36L-24 4H-3L-9 35L25 -7H4Z','M-35 25L0 -30L35 25ZM-16 -5L-6 1L2 -8L15 -5','M-30 7L-21 -21L12 -30L32 -2L15 28L-15 23ZM-21 -21L4 0L15 28M4 0L32 -2','M-32 6H32L17 24H-17ZM-13 6V-24H13V6M0 -24V-34','M0 -34C35 -5 31 27 0 28C-36 22 -23 0 -14 -9L-9 2Z','M-35 8H35M-25 8A25 25 0 0 1 25 8M-20 18H20M-12 28H12','M-30 0A30 30 0 1 0 30 0A30 30 0 1 0 -30 0M-22 0L0 26L22 0','M-31 0L-18 -24H18L31 0L0 29ZM-31 0H31M-18 -24L0 29L18 -24','M-32 30L-14 1L-32 -10L-7 -9L4 -34L11 -10L34 -18L19 5L32 26L0 16Z','M-30 9L24 -25L32 -12L-20 23ZM-9 21A10 10 0 1 0 11 21','M-32 -6H32M-24 -6V27H24V-6M-31 -6V-24H-18V-14H-7V-24H7V-14H18V-24H31V-6','M-34 -20H34V20H-34ZM-20 -20V20M-6 -20V20M8 -20V20M22 -20V20','M-28 -30V4A28 28 0 0 0 28 4V-30H10V4A10 10 0 0 1 -10 4V-30Z','M-15 31L-8 -15H8L15 31ZM-13 -15V-25L0 -34L13 -25V-15ZM13 -22L35 -32M-13 -22L-35 -32','M-32 -12H12Q36 -14 21 -29M-23 0H29M-32 12H8Q31 15 14 29','M-33 -29L-13 0L-33 30M33 -29L13 0L33 30M-10 0H10','M0 -30Q50 -8 0 32Q-50 -8 0 -30ZM-16 0L0 13L16 0','M0 32L-6 -5L-27 -29L-5 -15L2 -34L7 -12L28 -27L8 0Z','M-34 11Q0 -45 34 11ZM-18 11L-7 -13H7L18 11M-25 20H25','M-13 -5C-38 -34 -46 0 -13 23C17 0 4 -27 -13 -5M13 -5C-10 -34 -18 0 13 23C43 0 30 -27 13 -5','M-30 -28H30V28H-30ZM-30 -28L30 28M-30 28L30 -28M0 -28V28M-30 0H30','M-32 -14Q32 -14 15 -29M-32 0H32M-32 14Q32 14 15 29','M0 -34L30 -16V16L0 34L-30 16V-16ZM0 -24V24M-21 0H21','M-32 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0M0 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0','M-23 0A23 23 0 1 0 23 0A23 23 0 1 0 -23 0M0 -35V-26M0 26V35M-35 0H-26M26 0H35','M-34 -20Q0 -4 34 -20M-34 0Q0 16 34 0M-34 20Q0 36 34 20','M-32 30V-30H32V30M-20 30V-16H20V30M0 -16V8L-10 0M0 8L10 0','M-19 -28H8V-3L31 10V25H-19ZM-19 15H31','M-32 25V-6L-20 -18L-9 -7L0 -31L9 -7L20 -18L32 -6V25Z','M0 -34L8 -14L30 -18L16 0L30 18L8 14L0 34L-8 14L-30 18L-16 0L-30 -18L-8 -14Z','M-22 30C42 -2 -35 -10 24 -33M22 30C-42 -2 35 -10 -24 -33','M-30 28V-4A30 30 0 0 1 30 -4V28L15 17L0 28L-15 17ZM-13 -5V4M13 -5V4','M-18 23V-16L0 -32L18 -16V23ZM-26 23H26M0 -5V13M-9 4H9','M-34 20Q-8 -41 33 -15Q0 -19 16 20ZM-20 30H25','M-35 29C-24 -33 14 -39 35 -13C5 -21 6 24 35 29ZM-21 15L-7 -9'];
const T=Math.PI*2,{sin,cos}=Math,PATHS=[];
function icon(j){return PATHS[j]||(PATHS[j]=new Path2D(ICO[j]))}
/* 原稿 props.js 的 drawProp：快取改 2 倍(176px)省記憶體，只快取實際出場的招式 */
const PC=new Map();
function drawProp(ctx,j,H,t,outline){
 const key=j+'|'+H;let c=PC.get(key);
 if(!c){
 c=document.createElement('canvas');c.width=c.height=176
 const x=c.getContext('2d');x.scale(2,2);x.translate(44,44);x.lineCap=x.lineJoin='round'
 const ink='#1e162a',white='#fffcdc',gold='#ffbe49',red='#e44028',blue='#72efff'
 function g(color=H,a=30){let f=x.createLinearGradient(-a,-a,a,a);[white,color,'#37213e',color].forEach((v,i)=>f.addColorStop([0,.37,.84,1][i],v));return f}
 const metal=g('#9bb7c9'),brass=g(gold),ice=g(blue),ruby=g(red),m=g()
 function p(d,f=null,s=ink,w=2){let b=typeof d==='string'?new Path2D(d):d;if(f){x.fillStyle=f;x.fill(b)}if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke(b)}}
 function l(d,s=white,w=1.6){p(d,null,s,w)}
 function o(a,b,r,f,h=r,s=ink,w=1.6){let q=new Path2D;q.ellipse(a,b,r,h,0,0,7);p(q,f,s,w)}
 function spin(n,fn){for(let i=0;i<n;i++){x.save();x.rotate(i*2*Math.PI/n);fn(i);x.restore()}}
 function bolt(a,b){o(a,b,2,gold);o(a-.4,b-.5,.8,white,.8,null)}
 function star(a,b,r){x.save();x.translate(a,b);x.scale(r,r);p('M0 -1Q.04 0 .8 0Q0 .04 0 1Q-.04 0 -.8 0Q0 -.04 0 -1',white,null);x.restore()}
 function jewel(r){o(0,0,r,m);o(-r*.28,-r*.33,r*.31,white,r*.15,null);star(-r*.59,-r*.56,r*.38)}
 switch(j){
 case 0:case 1:{
 const handles='M-26 -5C-46 -16 -41 4 -25 6M26 -5C46 -16 41 4 25 6'
 l(handles,ink,7);l(handles,brass,4)
 p('M-30 -7Q-29 22 -17 27Q0 34 17 27Q29 21 30 -7Z',j?ruby:metal)
 l('M-23 3Q-22 17 -15 21',white,3);l('M-24 20Q0 30 24 20',gold,2)
 o(0,-7,31,j?metal:'#9d3117',10,ink,3);o(0,-7,30,null,9,gold,2)
 if(!j){o(0,-6,26,'#d34b12',6,null);for(let i=0;i<8;i++)o(-20+i*6,-7+3*Math.sin(i*8),i%3+1.8,i%2?gold:'#fff191',2,'#ad2b10',1)
 l('M-14 -14C-25 -24 -8 -25 -15 -35M0 -17C11 -26 -6 -26 3 -39M14 -14Q24 -19 17 -28',white,3);o(-22,-21,2,gold);o(9,-32,3,gold)
 }else{p('M-26 -9Q0 -32 26 -9Q0 -2 -26 -9',metal)
 o(0,8,11,brass);o(0,8,8,white);l('M-6 6Q0 -3 6 6',red,2);l('M0 9L5 4',ink,2);bolt(0,8)
 l('M0 -14V-29',ink,8);l('M0 -14V-29',gold,4);o(0,-29,15,null,6,ink,7);o(0,-29,15,null,6,red,4);bolt(0,-29);l('M-29 -16L-37 -26M28 -16L36 -26',gold,3)}
 break}
 case 2:p('M-33 -12L9 -25L32 -13V13L-9 27L-33 14Z',brass);p('M-33 -12L9 -25L32 -13L-9 1Z',white);l('M-9 1V26M-31 2L-10 15L30 1','#ec8627',3);for(let i=0;i<8;i++)o(i*5-23,-15+Math.sin(i)*4,1.8,gold,1,null);break
 case 3:case 19:case 24:p(outline,j===19?metal:brass);p('M-18 -14L5 -24L16 -6L-7 3Z',j===19?'#c2e2f0':'#ffe380',null);l('M-18 -14L-7 3L-9 18M-7 3L16 -6L22 6');star(-12,-16,8);break
 case 4:for(let i=0;i<6;i++)o(Math.sin(i)*19,Math.cos(i)*13,14,m);o(0,0,18,H,11,null);o(0,0,10,white,9,null);for(let a of [-4,4])o(a,-2,3,ink);l('M-5 8V12M0 8V12M5 8V12',white,3);break
 case 5:spin(3,()=>p('M0 0Q-30 -13 -9 -32Q-16 -19 0 -26Q27 -22 0 0',m));jewel(8);break
 case 6:case 7:p('M-9 -28L9 -27Q2 4 30 14L14 12L26 31L6 14L1 35L-6 11L-30 29L-15 7L-34 11Q-4 1 -9 -28',g('#bc742e'));l('M-5 -20Q-2 2 -17 11M5 5L12 15',gold);for(let a of [-1,1]){x.save();x.scale(a,1);p('M2 -17Q9 -37 31 -28Q21 -7 2 -17',g('#85ed5e'));l('M5 -17L21 -25');x.restore()}if(j===7){o(0,-6,19,'#327345',11);o(0,-15,16,'#5aae3d',10);o(0,-26,12,'#ade35d',8)}break
 case 8:l('M-18 29C38 -11 -32 -36 21 -24',ink,19);l('M-18 29C38 -11 -32 -36 21 -24',m,15);for(let i=0;i<7;i++)o(-10*Math.sin(i),25-8*i,3,white,3,'#c773b9');break
 case 9:case 31:case 38:case 42:case 50:case 51:if(j>48)p(outline,m);spin(j===9?4:1,()=>{l(outline,m,6);l(outline,white,1.4)});for(let i=0;i<7;i++)o(i*8-23,-22+5*Math.sin(i),i%3+1,H,2,white,1);break
 case 10:p(outline,ice);o(-6,8,5,white,8,null);star(11,-4,6);break
 case 11:p('M-27 -17L-22 24Q0 36 22 24L27 -17Z',g('#95744f'));for(let a=-2;a<3;a++)l('M'+a*10+' -14L'+a*8+' 25',ink,1);l('M-25 -2Q0 8 25 -2M-23 16Q0 26 23 16',metal,5);o(0,-17,28,'#27238f',9,gold,3);l('M-16 -16Q-6 -22 6 -18T17 -5',blue,3);break
 case 12:jewel(23);o(0,0,19,null,19,'#ffeabf',1);break
 case 13:x.rotate(.54);p('M-7 -34H7V34H-7Z',g('#e87591'));for(let i=-27;i<27;i+=12)l('M-6 '+i+'l12 7',white,4);o(0,-34,7,ink,3,white);break
 case 14:p(outline,white);jewel(15);o(0,0,7,ink);star(-6,-6,6);break
 case 15:l('M0 15V33',ink,10);l('M0 15V33',gold,5);o(0,-7,23,brass,27);o(0,-7,19,ice,22);l('M-13 -3L4 -23M-8 5L10 -15',white,3);break
 case 16:case 25:case 41:case 46:spin(10,i=>{p('M-5 -9L0 -34L5 -9Z',i%2?brass:m);star(0,-34,4)});jewel(15);break
 case 17:case 21:p(outline,j===21?ruby:brass);p(j===21?'M0 -8Q21 21 0 24Q-16 23 0 -8':'M5 -21L-10 1H2L-3 20L13 -4H0Z',white,null);break
 case 18:p(outline,metal);p('M-17 -3L0 -30L15 -6L6 -10L0 -4L-7 -12Z',white);l('M0 -4L-10 12L-7 17L-14 24',ink);break
 case 20:p(outline,brass);p('M-14 -24H14V5H-14Z',ruby);o(0,-9,7,'#ffef95',12,null);l('M-16 -23H16M-28 11H28',gold,3);break
 case 22:case 23:case 40:spin(j===40?2:1,()=>{if(j===40)x.translate(17,0);spin(12,()=>l(j===40?'M0 -12V-16':'M0 -26V-33',gold,3));o(0,0,j===40?12:24,brass,undefined,white);star(-5,-6,6)});if(j===22)l('M-32 6H32M-25 14H25M-14 22H14',blue,5);break
 case 26:case 27:if(j===27){p(outline,ruby);l('M-22 6H22M-21 16H21M0 6V16',ink)}
 x.rotate(-.42);p('M-30 -10Q-39 0 -30 10H30V-10Z',metal);for(let a of [-22,15,25])l('M'+a+' -10v20',gold,3);o(30,0,5,ink,11,gold,3);o(-10,11,12,brass);o(-10,11,7,ink);bolt(-10,11);break
 case 28:p('M-33 -18L19 -25L34 -17V18L-18 26L-33 17Z',ruby);l('M-33 -18L-18 -11L34 -17M-18 -11V25',ink);for(let i=-13;i<=29;i+=6)l('M'+i+' '+(-8-i*.12)+'v28',metal,2);l('M-28 -12V15M-23 -10V18',gold);break
 case 29:p(outline,ruby);l('M-27 -12H-12M11 -12H27',white,5);l('M-20 -2Q-20 24 0 24',gold,3);p('M3 -36L-7 -21H0L-4 -9L9 -25H3Z',brass);break
 case 30:p(outline,metal);l('M-11 3L9 -5M-13 21L11 12',red,7);p('M-14 -15V-26H14V-15Z',brass);star(0,-21,10);l('M-17 -15H17',ink,3);break
 case 32:case 33:case 39:p(outline,m);spin(6,()=>{p('M0 -26L8 -11L0 -5L-8 -11Z',metal);bolt(0,-17)});jewel(11);break
 case 34:p(outline,g('#8cd94c'));l('M1 30L-1 -6',white,4);o(1,25,6,white,9);break
 case 35:p(outline,g('#357b44'));o(0,4,12,'#84b445',9,gold);o(26,1,8,'#98cf5c');bolt(28,-1);l('M-25 12H25',gold,4);break
 case 36:case 37:l(outline,ink,7);l(outline,brass,4);l(outline,white,1);for(let i=-1;i<2;i++)bolt(i*14,0);break
 case 43:case 45:p(outline,metal);l('M-30 -5H30M-30 14H30',brass,5);for(let a of [-24,24])for(let b of [-5,14])bolt(a,b);break
 case 44:p(outline,g('#a05332'));l('M-17 -24H6M-17 -16H6M-18 18H30',brass,5);l('M-7 -9L8 1M-11 -4L3 6',white,3);bolt(-10,9);break
 case 47:l(outline,ink,8);l(outline,m,5);for(let a of [-20,0,20])p('M0 '+a+'l14 -8l-6 10Z',brass);break
 case 48:p(outline,m);for(let a of [-10,10])o(a,-6,5,white,8,ink,3);l('M-6 9Q0 16 6 9',ink,3);break
 case 49:p(outline,metal);l('M-14 18V-13L0 -26L14 -13V18',gold);l('M-10 0H10M0 -11V12',white,4);l('M-24 24H24',brass,6);break
 default:p(outline,m)
 }
 if(PC.size>40)PC.delete(PC.keys().next().value)
 PC.set(key,c)
 }
 ctx.drawImage(c,-44,-44,88,88)
}
/* 原稿畫面的形狀名稱：一般招依預警形狀；破解招(奇數)一律當「全場」 */
function shName(o){if(o.twj&1)return '全';return o.sh==='c'?'圈':o.sh==='f'?'扇':o.sh==='r'?'線':'環'}
function clipPath(o){const p=new Path2D();
 if(o.sh==='c')p.arc(o.x,o.y,o.r,0,T);
 else if(o.sh==='f'){p.moveTo(o.x,o.y);p.arc(o.x,o.y,o.r,o.a-o.sp,o.a+o.sp);p.closePath()}
 else if(o.sh==='r'){const c=cos(o.a),s=sin(o.a),w=o.w/2,L=o.len;p.moveTo(o.x+s*w,o.y-c*w);p.lineTo(o.x+c*L+s*w,o.y+s*L-c*w);p.lineTo(o.x+c*L-s*w,o.y+s*L+c*w);p.lineTo(o.x-s*w,o.y+c*w);p.closePath()}
 else{p.rect(o.x,o.y,o.w,o.h);(o.safe||[]).forEach(z=>{p.moveTo(z.x+z.r,z.y);p.arc(z.x,z.y,z.r,0,T)})}
 return p}
/* 原稿座標(首領在 0,0 朝 +x；圈形中心在 260,0)→世界座標 */
function place(x,o){const k=o.twj&1,a=o.ba||0;
 if(o.sh==='c'){const s=o.r/108;x.translate(o.x,o.y);x.rotate(a);x.scale(s,s);x.translate(-260,0);return}
 let s=1,r=a;
 if(o.sh==='f'){s=k?o.r/600:o.r/360;r=o.a}else if(o.sh==='r'){s=o.len/530;r=o.a}else if(!(o.safe&&o.safe.length))s=Math.max(o.w,o.h)/800;
 const bx=o.bx!=null?o.bx:o.x,by=o.by!=null?o.by:o.y;x.translate(bx,by);x.rotate(r);x.scale(s,s)}
function spell(x,j,t,u,e,H,ok,N){
 x.strokeStyle=H;x.fillStyle=H;x.lineWidth=3;x.lineJoin='round';x.lineCap='round'
 let gain=Math.max(0,1-e),burst=Math.min(1,e*3)
 function obj(X,Y,k,rot=0,squash=1){x.save();x.translate(X,Y);x.rotate(rot);x.scale(k,k*squash);x.globalAlpha=.85*gain;drawProp(x,j,H,t,icon(j));x.restore()}
 function ball(X,Y,R,alpha=.45){x.save();x.globalAlpha=alpha*gain;x.beginPath();x.arc(X,Y,Math.abs(R),0,T);x.fill();x.stroke();x.beginPath();x.strokeStyle='#fff';x.arc(X,Y,Math.abs(R*.65),3.5,4.6);x.stroke();x.restore()}
 function tentacle(i,ang,v,W){const c=cos(ang),s=sin(ang),D=110+((i*.37)%1)*170,bx=c*D,by=s*D,grow=Math.min(1,u*1.7)*(1-Math.min(1,e*1.6)),slam=Math.max(0,(u-.72)/.28),Lt=(88+((i*.53)%1)*45)*grow;if(Lt<2)return;const n=9,pts=[];
  for(let k=0;k<=n;k++){const q=k/n,up=Lt*q*(1-slam*.85),fw=Lt*q*slam*.9+Math.sin(q*2.6+t*5+i)*12*q*(1-slam*.6);pts.push([bx+UP[0]*up+c*fw,by+UP[1]*up+s*fw])}
  x.save();x.globalAlpha=.95*gain;x.lineCap='round';x.beginPath();x.ellipse(bx,by,22*grow+6*slam,9*grow+3*slam,0,0,T);x.fillStyle='rgba(20,60,90,.45)';x.fill();
  for(let pass=0;pass<2;pass++)for(let k=0;k<n;k++){const w=(1-k/n)*18+3;x.strokeStyle=pass?H:'#0d2a44';x.lineWidth=pass?w:w+4;x.beginPath();x.moveTo(pts[k][0],pts[k][1]);x.lineTo(pts[k+1][0],pts[k+1][1]);x.stroke()}
  x.fillStyle='#ffd9ef';for(let k=1;k<n-1;k+=2){const w=(1-k/n)*18+3;x.beginPath();x.arc(pts[k][0]-UP[1]*w*.25,pts[k][1]+UP[0]*w*.25,Math.max(1.5,w*.18),0,T);x.fill()}
  if(slam>.6){x.strokeStyle='#e8fbff';x.lineWidth=2;x.globalAlpha=gain*(slam-.6)*2.5;const p=pts[n];x.beginPath();x.ellipse(p[0],p[1],18+30*slam,7+12*slam,0,0,T);x.stroke()}x.restore()}
 function line(...p){x.globalAlpha=.85*gain;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()}
 for(let i=0;i<N;i++){
 let a=T*i/N,v=(t*.74+i*.618)%1,B=sin(a),A=cos(a),W=sin(t*6+i),F=(i+.5)/N-.5,R=116+320*v,L=520*u,ang=F*1.62,X=cos(ang)*330*u,Y=sin(ang)*330*u,K=.4+u*.6,Z=ok?1-burst:1+burst*.35
 switch(j){
 case 0:ball(260+68*A*W,52*B-90*burst,4+17*v);line(260,28,260+45*A*burst,28-115*burst*v);break
 case 1:if(!i)obj(260,45,1.7,W*.05);ball(260+F*125*v,5-190*v,5+27*v,.5*(1-v));break
 case 2:obj(X,Y,.7,ang);line(X*.7,Y*.7,X,Y);ball(X*.92,Y*.92,6+W*3);break
 case 3:obj(260+A*(55*K+burst*130),B*(55*K+burst*130),K*(1-.6*burst),a+burst*i);break
 case 4:ball(A*R,B*R,32+W*15,.26);ball(A*R+24,B*R-25,23,.22);break
 case 5:{let z=a+t*4,r=340*(1-v);ball(260+r*cos(z),r*sin(z)*.6,26*v);line(260+r*cos(z),r*sin(z)*.6,260+r*cos(z-.3),r*sin(z-.3)*.6);break}
 case 6:line(0,0,L*.45,F*66+W*9,L,F*95);obj(L*v,F*82,.65,1.57+W*.4);break
 case 7:obj(240+A*190*Z,B*120-65*u,1+u+W*.15);break
 case 8:if(i%2==0)tentacle(i,ang,v,W);break
 case 9:obj(260+cos(a+t)*175*Z,sin(a+t)*94*Z,.9,t*4);break
 case 10:ball(L*v,42*F,25*v);line(L*v,42*F,L*v-90*v,85*F);break
 case 11:if(!i)obj(155,-80,2,t);ball(155+280*v,220*v*v-80,42*v);break
 case 12:ball(260+155*F,180*v-98,13+4*W,.9);break
 case 13:line(0,-30,135*Z,-70,260*Z,0);ball(260*(1-v),-65*sin(v*3),10);break
 case 14:obj(260+B*80,A*75,.8,a+t,cos(t*3));break
 case 15:obj(260+F*520,W*50,1.5,0,cos(t*4+i));break
 case 16:obj(260+87*A*v,B*87*v,.6,a+t);line(260,0,260+87*A*v,B*87*v);break
 case 17:line(260+F*450,-200,210+W*40,-88,290+F*130,-90,260,0);break
 case 18:obj(520*v,52-104*u,.95,t+i);break
 case 19:obj(260+370*F,320*v-210,1.5,t+i);break
 case 20:obj(260+78*A,60*B-42*v,.55,W*.2);break
 case 21:obj(260+240*A*(1-v),130*B*(1-v),1.4*v,W*.4);break
 case 22:line(0,F*85,L*v,F*85+W*20,L,F*85);if(!i)obj(L,0,1.5);break
 case 23:ball(260,0,85*K*Z,.08);obj(260+A*320*(1-v),B*180*(1-v),.5,a);break
 case 24:obj(X*v,Y*v,.4+v,5*v+i);break
 case 25:obj(260+A*(70+170*burst),B*(50+130*burst),.5+.4*u+.3*burst,a+t);break
 case 26:ball(260+F*130,140*v*v-115,17);break
 case 27:obj(500*F+240,110,.9,-u);ball(240+500*F*(1-v),110-245*sin(v*3),12);break
 case 28:if(i%3==0)obj(530*(i+1)/N,50-55*u,1.6,0,u);break
 case 29:obj(260+260*F*Z,130*B*(1-u),1,t*2);break
 case 30:line(0,0,360*cos(.81*W),360*sin(.81*W));break
 case 31:line(500*v-30,360*F,500*v-100,360*F+45);obj(500*v-100,360*F+45,.6);break
 case 32:obj(L-34*i,0,1.3,0,.8+.25*W);break
 case 33:obj(260+cos(a+t)*140*Z,sin(a+t)*90*Z,1.1,a+t);break
 case 34:obj(260+F*165,60-62*u,1,W*.2,2*u);break
 case 35:if(!i)obj(260,0,1.8*Z,burst*3);line(260,0,260+A*130*u,B*130*u);break
 case 36:obj(240+A*110,B*99,.9+W*.2);break
 case 37:if(!i)obj(260,0,2.6-1.2*u+.4*burst,0,.75);break
 case 38:obj(X*v,Y*v,.7+v,ang);break
 case 39:obj(260+cos(t+a)*170,sin(t+a)*120,.85,t);break
 case 40:line(0,40*B,L,40*B);if(!i)obj(L,0,1.45,t);break
 case 41:if(i<2)obj(260+(i?1:-1)*220*(1-u),0,2*Z,t);break
 case 42:obj(L*v,28*W,1.1,W*.25);break
 case 43:if(!i)obj(100,-90*u,2);line(100,0,100+420*u,330*F);break
 case 44:obj(A*R,B*R,1.4,0,.4+v);break
 case 45:if(!i)obj(260,0,2.2*K*Z);ball(260+130*A,180-350*v,8);break
 case 46:obj(X*v,Y*v+34*W,.9,t*6);break
 case 47:obj(260+A*96*(1-u),B*90,1.5,a+t);break
 case 48:obj(X*.8,Y*.8,1.2,W*.2);break
 case 49:ball(260+F*540,W*110,60,.14);if(!i)obj(260,0,1.7);break
 case 50:obj(X,Y,1.4+W*.35,ang);break
 case 51:obj(420*u-40+32*W,360*F,1.6,0,1.2);break
 }
 }
}
function flowParts(x,j,t,u,e,H,sh,q,cnt){
 const flow=P[j][5],hit=e>0;x.save();x.globalCompositeOperation='lighter';x.fillStyle=H;x.strokeStyle=H;x.lineWidth=5
 for(let i=0;i<cnt;i++){
 let v=(i*.618+t*.46)%1,A=i*2.4+t*(flow==2?2:.25),R=sh=='圈'?100:sh=='環'?116+v*420:400,X=260,Y=0
 if(sh=='圈'){X+=cos(A)*R*Math.sqrt(v);Y=sin(A)*R*Math.sqrt(v)}
 else if(sh=='環'){X=cos(A)*R;Y=sin(A)*R}
 else if(sh=='扇'){A=sin(i*32)*.81;X=360*v*cos(A);Y=360*v*sin(A)}
 else{X=(sh=='線'?530:800)*v-(sh=='全'?180:0);Y=sin(i*77)*(sh=='全'?198:52)}
 Y+=[-65*v,60*v,26*sin(A*4),0,90*(v-.5),18*sin(X/28)][flow]
 x.save();x.translate(X,Y);x.rotate([-1.57,1.57,A+1.57,0,1.1,cos(X/28)*.5][flow]);x.globalAlpha=.48*sin(v*Math.PI)*(hit?Math.max(0,1-e*2):1)
 x.beginPath();x.moveTo(-12-v*34,0);x.lineTo(0,-2);x.lineTo(0,2);x.closePath();x.fill()
 if(!q&&i%3==0){x.scale(.27,.27);x.stroke(icon(j))}x.restore()
 }
 x.restore()}
function burstRing(x,j,e,H,sh,q){if(e>=1)return;const step=P[j][4],cx=sh=='圈'?260:sh=='環'?240:sh=='全'?0:220;
 x.save();x.translate(cx,0);x.globalCompositeOperation='lighter';x.strokeStyle=H;x.fillStyle=H;x.globalAlpha=(1-e)**2;x.lineWidth=7*(1-e);x.beginPath();x.arc(0,0,20+140*Math.sqrt(e),0,T);x.stroke()
 const n=[30,14,6][q];for(let i=0;i<n;i++){x.save();x.rotate(i*2.4+e*step*.18);let L=(65+i*37%175)*Math.sqrt(e);x.beginPath();x.moveTo(L*.4,0);x.lineTo(L,-4);x.lineTo(L,4);x.fill();if(!q){x.translate(L,0);x.scale(.25,.25);x.lineWidth=5;x.stroke(icon(j))}x.restore()}
 x.restore()}
/* o：遊戲預警物件(要有 twj)；e>0 表示預警結束後的爆發階段(秒) */
let UP=[0,-1];
function draw(ctx,o,q,e,ok){
 const j=o.twj;if(!(j>=0&&j<52))return;q=Math.max(0,Math.min(2,q|0))
 const dur=o.dur||1,t=e>0?dur+e:Math.min(o.t||0,dur),u=Math.min(1,t/dur),sh=shName(o),H=e>0&&ok?'#72ffcf':'#'+P[j][0]
 ctx.save();ctx.shadowBlur=0;ctx.clip(clipPath(o),'evenodd');place(ctx,o);{const m=ctx.getTransform(),det=m.a*m.d-m.b*m.c||1;let ux=(m.d*0-m.c*(-1))/det,uy=(-m.b*0+m.a*(-1))/det;const L=Math.hypot(ux,uy)||1;UP=[ux/L,uy/L]}
 const pc=[40,18,0][q];if(pc)flowParts(ctx,j,t,u,e,H,sh,q,pc)
 spell(ctx,j,t,u,e,H,ok,[12,7,4][q])
 if(e>0)burstRing(ctx,j,e,H,sh,q)
 ctx.restore()}
const FINS=[];
function fin(o,ok,now){if(!(o&&o.twj>=0))return;FINS.push({o,ok:!!ok,t0:now});while(FINS.length>6)FINS.shift()}
function fins(ctx,now,q,floor){for(let i=FINS.length-1;i>=0;i--){const f=FINS[i],e=now-f.t0;if(e>.9||e<0){FINS.splice(i,1);continue}floor(f.o.x,f.o.y,()=>draw(ctx,f.o,q,Math.max(.001,e),f.ok))}}
/* 原稿 Web Audio 合成音：開始 3 聲、結束 5 聲(成功上行、失敗下墜) */
function snd(ac,dest,j,end,ok){const pal=P[j];if(!pal||!ac)return;const base=pal[2],type=pal[3],step=pal[4],t=ac.currentTime+.01,g=ac.createGain();g.gain.value=1;g.connect(dest)
 for(let i=0;i<(end?5:3);i++){
 let o=ac.createOscillator(),v=ac.createGain(),u=t+i*(end?.063:.15),p=base*2**((end&&ok?[0,4,7,12,16][i]:i*step)/12)*(end&&!ok?.55:1)
 o.type=end&&ok?'sine':type;o.frequency.setValueAtTime(p,u);o.frequency.exponentialRampToValueAtTime(p*(end&&!ok?.25:1.3),u+.24)
 v.gain.setValueAtTime(0,u);v.gain.linearRampToValueAtTime(.06,u+.012);v.gain.exponentialRampToValueAtTime(.0001,u+.32);o.connect(v);v.connect(g);o.start(u);o.stop(u+.34)}
 setTimeout(()=>{try{g.disconnect()}catch(err){}},1200)}
window.TWFX={draw,fin,fins,snd,clear(){FINS.length=0},get n(){return FINS.length}};
})();
