/* ★ 試玩版實驗功能：迷宮專用「英雄圖鑑」(2026-12-13 老師：左右翻頁看所有角色的技能，用抽卡抽中的全螢幕風格＋走路小人；
     裝備、四維圖、各項能力和配點都在這裡進行)
   ● 這個檔案只放在 muzha-test/，由試玩版首頁在迷宮載入完成後放進迷宮那一頁執行；
     靠迷宮檔尾的 window.__mzLab(只有免登入模式才有)讀資料。⇒ 正式登入的玩家看不到這個功能；之後要套用到正式版，再把這段程式搬進 muzha/index.html 即可。
   ● 全部重用迷宮現成的資料和函式(HD 英雄資料、hStats 能力、fmAtHtml/fmAtBind 配點、eqHtml/gearEquip 裝備、skI 技能圖示…)，
     不另外存任何東西：配點照原本規則存在迷宮自己的等級存檔，裝備照原本規則只存在這一局。 */
(function(){
'use strict';
var A=window.__mzLab;if(!A||window.__mzDex)return;window.__mzDex=1;
/* 迷宮提供的資料和函式(固定不變的直接取出來用;會變的(隊伍、這一局 S0…)每次都從 A 讀) */
var HD=A.HD,HKEYS=A.HKEYS,CLS=A.CLS,ROLEN=A.ROLEN,HROLE=A.HROLE,HFILT=A.HFILT,ROLE_LINE=A.ROLE_LINE,TYN=A.TYN,EQ_SL=A.EQ_SL,AT_K=A.AT_K,R=A.R,CHANT_SK=A.CHANT_SK,CH_TN=A.CH_TN,CH_TB=A.CH_TB,chTier=A.chTier,
    canUse=A.canUse,hStats=A.hStats,atStats=A.atStats,ptsFree=A.ptsFree,atOpen=A.atOpen,mzHLv=A.mzHLv,mzXpHtml=A.mzXpHtml,heroPic=A.heroPic,heroPos=A.heroPos,imU=A.imU,skI=A.skI,skIcH=A.skIcH||function(k,s,e){return e},mzSec=A.mzSec,esc=A.esc,toast=A.toast,saveOpt=A.saveOpt,advSfx=A.advSfx,
    fmAtHtml=A.fmAtHtml,fmAtBind=A.fmAtBind,fmDraw=A.fmDraw,eqHtml=A.eqHtml,gearEquip=A.gearEquip,gearOff=A.gearOff,gearSwap=A.gearSwap,title=A.title,teamInfo=A.teamInfo;
var D=document,el=null,cur=null,tab='sk',filt='all',from='',wasPaused=false,rowT=0,flip=0,MX=null;
var TH={m:{c:'#ffb48a',a:'#e8622e',t:'#9a2c0c',b:'#ff8a3c',b1:'#fff3ea',b2:'#ffd9bf'},
        c:{c:'#9be8a8',a:'#2fa85a',t:'#12602c',b:'#3fc070',b1:'#f0fff2',b2:'#c8f2d0'},
        r:{c:'#9ccfff',a:'#2f7fe0',t:'#103f8a',b:'#4a9cf0',b1:'#eff7ff',b2:'#c6e2ff'}};
var CSS=[
'#lxdex{position:fixed;inset:0;z-index:60;overflow:hidden;background:#fff;touch-action:none;-webkit-user-select:none;user-select:none}',
'#lxdex .st{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;font-family:"Microsoft JhengHei UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",system-ui,sans-serif;color:#1c1840}',
'#lxdex .bg{position:absolute;inset:0;background:radial-gradient(ellipse at 24% 55%,#fff 0%,var(--b1) 30%,var(--b2) 72%,var(--c) 130%)}',
'#lxdex .bg:after{content:"";position:absolute;inset:-20%;background:repeating-linear-gradient(115deg,transparent 0 46px,rgba(255,255,255,.55) 46px 50px,transparent 50px 120px);opacity:.5;animation:dxSlide 9s linear infinite}',
'@keyframes dxSlide{0%{transform:translateX(-6%)}100%{transform:translateX(6%)}}',
'#lxdex button{font-family:inherit;cursor:pointer;touch-action:manipulation}',
/* 上方：返回、篩選、第幾位 */
'#lxdex .bk{position:absolute;left:18px;top:14px;z-index:9;height:52px;padding:0 22px;border-radius:14px;border:0;font-size:23px;font-weight:900;color:#fff;background:linear-gradient(180deg,#5a5f80,#3a3e5a);box-shadow:inset 0 2px 0 rgba(255,255,255,.3),0 4px 0 #1e2136}',
'#lxdex .flt{position:absolute;left:150px;top:16px;z-index:9;display:flex;gap:6px}',
'#lxdex .flt button{height:46px;padding:0 15px;border-radius:99px;border:2px solid var(--a);background:#fff;color:var(--t);font-size:20px;font-weight:800}',
'#lxdex .flt button.on{background:var(--a);color:#fff}',
'#lxdex .cnt{position:absolute;right:22px;top:18px;z-index:9;font-size:22px;font-weight:900;color:#3a2410;text-shadow:none;-webkit-text-stroke:0;background:#fff;border:2px solid var(--a);border-radius:99px;padding:5px 18px}',
/* 左右翻頁 */
'#lxdex .nav{position:absolute;top:50%;z-index:9;width:62px;height:112px;margin-top:-40px;border:0;border-radius:18px;font-size:34px;font-weight:900;color:#fff;background:linear-gradient(180deg,#ffe27a,#f0a020);-webkit-text-stroke:2px #6a3a00;paint-order:stroke fill;box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 5px 0 #8a4a00,0 8px 16px rgba(0,0,0,.25)}',
'#lxdex .nav:active{transform:translateY(3px)}#lxdex .nav.pv{left:12px}#lxdex .nav.nx{right:12px}',
/* 左半：光環＋立繪卡＋走路小人 */
'#lxdex .L{position:absolute;left:84px;top:74px;bottom:14px;width:400px}',
'#lxdex .st.ph .L{left:72px;width:250px}#lxdex .st.ph .R{left:330px;right:80px}#lxdex .st.ph .moon{width:300px;height:300px;margin:-150px 0 0 -150px}#lxdex .st.ph .walk{right:-40px;transform:scale(.8);transform-origin:100% 100%}#lxdex .st.ph .skillFee{font-size:17px}#lxdex .st.ph .skb u,#lxdex .st.ph .skb em{font-size:17px}#lxdex .st.ph .atp .fm-ath small{font-size:16px}#lxdex .st.ph .atp .fa b{font-size:17px}#lxdex .st.ph .atp .fa cite{font-size:15px}#lxdex .st.ph .rad small{font-size:16px}',   /* ★ T1218ak 手機：左邊立繪區變窄，右邊說明區跟電腦一樣寬 */
'#lxdex .moon{position:absolute;left:50%;top:46%;width:430px;height:430px;margin:-215px 0 0 -215px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0%,var(--c) 55%,var(--a) 120%);opacity:.75}',
'#lxdex .moon:before{content:"";position:absolute;inset:-9%;border-radius:50%;border:4px dashed rgba(255,255,255,.9);animation:dxSpin 24s linear infinite}',
'@keyframes dxSpin{to{transform:rotate(360deg)}}',
'#lxdex .cw{position:absolute;left:0;right:0;top:50%;height:min(100%,660px);transform:translateY(-50%)}',
'#lxdex .bvB{position:absolute;left:18px;bottom:22px;z-index:12;transform:rotate(-2.5deg);height:44px;padding:0 16px;border-radius:99px;border:3px solid #fff;background:linear-gradient(#ff7a59,#e2442b);color:#fff;font-size:19px;font-weight:900;box-shadow:0 4px 10px rgba(0,0,0,.3);cursor:pointer}',
'#lxBv{position:absolute;inset:0;z-index:20;background:#05060b;display:flex;align-items:center;justify-content:center}#lxBv video{width:100%;height:100%;object-fit:contain}#lxBv .bvS{position:absolute;left:4%;right:4%;bottom:5%;text-align:center;pointer-events:none;color:#fff;text-shadow:0 0 3px #000,0 1px 4px #000,0 0 10px #000}#lxBv .bvS b{display:block;font-size:19px;line-height:1.3}#lxBv .bvS small{display:block;font-size:15px;line-height:1.35;margin-top:3px}#lxBv .bvX{position:absolute;right:8px;top:8px;width:44px;height:44px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.55);color:#fff;font-size:20px;cursor:pointer}#lxBv .bvT{position:absolute;color:#fff;font-size:18px;font-weight:800}',
'#lxdex .cardf{position:absolute;left:30px;top:8px;bottom:86px;aspect-ratio:300/455;border-radius:20px;overflow:hidden;border:6px solid #fff;transform:rotate(-2.5deg);box-shadow:0 0 0 3px var(--a),0 14px 30px rgba(40,20,80,.35);background:#20243a}',
'#lxdex .cardf img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 18%}',
'#lxdex .cardf .big{display:none;position:absolute;left:0;right:0;top:50%;aspect-ratio:1;transform:translateY(-55%);background:33.333% 0/400% 300% no-repeat}',
'#lxdex .cardf.np{background:linear-gradient(180deg,var(--b1),var(--c))}#lxdex .cardf.np img{display:none}#lxdex .cardf.np .big{display:block}',
'#lxdex .cardf .shine{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.6) 45%,transparent 60%);transform:translateX(-130%);animation:dxShine 3.6s ease-in-out 1s infinite}',
'@keyframes dxShine{0%{transform:translateX(-130%)}45%,100%{transform:translateX(130%)}}',
'#lxdex .walk{position:absolute;right:-6px;bottom:0;width:170px;height:170px}',
'#lxdex .walk .sh{position:absolute;left:22px;right:22px;bottom:6px;height:30px;border-radius:50%;background:radial-gradient(ellipse,rgba(40,20,80,.4),transparent 70%)}',
'#lxdex .walk .wk{position:absolute;left:1px;top:-6px;width:96px;height:96px;transform-origin:0 0;transform:scale(1.75);background:0 0/384px 288px no-repeat;animation:dxWk .64s steps(4) infinite}',
'@keyframes dxWk{to{background-position-x:-384px}}',
'#lxdex .inL{animation:dxInL .32s cubic-bezier(.2,.9,.25,1.05) both}#lxdex .inR{animation:dxInR .32s cubic-bezier(.2,.9,.25,1.05) both}',
'@keyframes dxInL{0%{opacity:0;transform:translateX(-60px)}100%{opacity:1;transform:none}}@keyframes dxInR{0%{opacity:0;transform:translateX(60px)}100%{opacity:1;transform:none}}',
/* 右半：名字、標籤、分頁 */
'#lxdex .R{position:absolute;left:520px;right:90px;top:68px;bottom:10px;display:flex;flex-direction:column;gap:6px;min-height:0}',
'#lxdex .nmr{display:flex;align-items:flex-end;gap:14px;white-space:nowrap}',
'#lxdex .nm{font-size:54px;font-weight:900;line-height:1.08;letter-spacing:3px;color:var(--t);-webkit-text-stroke:7px #fff;paint-order:stroke fill;text-shadow:0 3px 8px rgba(0,0,0,.18);text-rendering:geometricPrecision}',
'#lxdex .nm.lg{font-size:44px}#lxdex .nm.xl{font-size:34px}',
'#lxdex .lv{font-size:22px;font-weight:900;color:var(--t);margin-bottom:8px;text-shadow:0 0 4px #fff,0 0 8px #fff}',
'#lxdex .tags{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
'#lxdex .chip{display:inline-flex;align-items:center;padding:3px 15px;border-radius:99px;font-size:20px;font-weight:900;background:#fff;border:2px solid var(--a);color:var(--t);white-space:nowrap}',
'#lxdex .chip.tm{background:linear-gradient(180deg,#ffe98a,#ffc93c);border-color:#d99a12;color:#3a2600}#lxdex .chip.lkp{background:#4a4a58;border-color:#2e2e3a;color:#fff}#lxdex .bvB.off{background:linear-gradient(135deg,#7a7a84,#55555e);border-color:#c8c8d2;color:#eee;cursor:not-allowed}',
'#lxdex .role{font-size:20px;font-weight:800;color:#2a2050;border-left:5px solid var(--a);padding-left:.55em;text-shadow:0 0 3px #fff,0 0 6px #fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'#lxdex .tabs{display:flex;gap:8px}',
'#lxdex .tabs button{flex:1 1 auto;min-width:max-content;height:52px;border-radius:14px 14px 0 0;border:3px solid var(--a);border-bottom:0;background:rgba(255,255,255,.7);color:var(--t);font-size:19px;font-weight:900;white-space:nowrap;padding:0 8px;letter-spacing:-.02em}',
'#lxdex .tabs button.on{background:var(--a);color:#fff}',
'#lxdex .tabs button{position:relative}#lxdex .tabs button em{position:absolute;top:-15px;right:6px;z-index:3;font-style:normal;font-size:15px;line-height:1.35;background:#e2542b;color:#fff;border:2px solid #fff;border-radius:99px;padding:1px 9px;box-shadow:0 2px 5px rgba(0,0,0,.25);pointer-events:none}   /* ★ 12-19 老師「能力配點旁的 +4 點移到上面不要被遮擋」：改成分頁右上角的小徽章 */',
'#lxdex .pane{flex:1;min-height:0;margin-top:-8px;border:3px solid var(--a);border-radius:0 0 16px 16px;background:rgba(255,255,255,.88);padding:8px 10px 6px;overflow:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch}',
'#lxdex .act{display:flex;gap:10px;align-items:center;margin-left:auto}',
'#lxdex .act small{flex:1;font-size:17px;font-weight:700;color:#2a2050;text-shadow:0 0 4px #fff}',
'#lxdex .act button{height:46px;padding:0 20px;border-radius:14px;border:2px solid #d99a12;font-size:21px;font-weight:900;color:#fff;background:linear-gradient(#ffe98a,#ffc93c);box-shadow:0 3px 0 #9c6a06;text-shadow:2.2px 0 .6px #1d6a3a,2.033px 0.843px .6px #1d6a3a,1.555px 1.555px .6px #1d6a3a,0.843px 2.033px .6px #1d6a3a,0 2.2px .6px #1d6a3a,-0.843px 2.033px .6px #1d6a3a,-1.555px 1.555px .6px #1d6a3a,-2.033px 0.843px .6px #1d6a3a,-2.2px 0 .6px #1d6a3a,-2.033px -0.843px .6px #1d6a3a,-1.555px -1.555px .6px #1d6a3a,-0.843px -2.033px .6px #1d6a3a,0 -2.2px .6px #1d6a3a,0.843px -2.033px .6px #1d6a3a,1.555px -1.555px .6px #1d6a3a,2.033px -0.843px .6px #1d6a3a}',
'#lxdex .act button.out{background:#fff;border-color:#c9cfe0;box-shadow:0 4px 0 #cfd9e8;color:#445;text-shadow:none}',
'#lxdex .act button:disabled{opacity:.55}',
/* 招式 */
'#lxdex .sk{display:flex;flex-direction:column;gap:5px;font-size:var(--sf,19px)}',
'#lxdex .skb{display:flex;gap:10px;align-items:flex-start;background:#fff;border:2px solid #e3d9f5;border-left:8px solid var(--k,#c3402a);border-radius:12px;padding:3px 10px 4px}',
'#lxdex .skillBadge{display:flex;flex-direction:column;align-items:center;flex:none;min-width:4.6em;gap:4px}#lxdex .skillBadge .ic{width:2.5em}#lxdex .skillFee{white-space:nowrap;font:bold max(13px,.7em)/1.3 system-ui;color:#20476b;font-variant-numeric:tabular-nums}#lxdex .skb.bu .skillFee{color:#72360c}#lxdex .skillBadge+div{min-width:0;flex:1}',
'#lxdex .skb .ic{flex:0 0 2.5em;height:2.5em;border-radius:.6em;background:var(--b1);border:2px solid var(--c);display:flex;align-items:center;justify-content:center;font-size:1.25em}',
'/* 12-14 老師：爆發技能和天賦用不同的色彩和邊框顯示來強調不同——爆發＝暖金橘底＋發光實線框，天賦＝青綠底＋虛線框(和編組頁同一套) */'+
'#lxdex .skb.bu{background:linear-gradient(135deg,#fff4d8,#ffd7a6);border:3px solid #e8791a;border-left:8px solid #e0461c;box-shadow:0 0 0 2px rgba(255,170,60,.3),0 0 10px rgba(255,140,30,.5)}#lxdex .skb.bu u{background:linear-gradient(#ff9a2e,#e0461c);font-size:.9em}#lxdex .skb.bu b{color:#8a2a05}#lxdex .skb.bu .ic{border-color:#e8791a;background:#fff0d0}'+
'#lxdex .skb.tal{background:linear-gradient(135deg,#eafcf7,#cdeee5);border:3px dashed #1f9c86;border-left:8px solid #1f9c86}#lxdex .skb.tal u{background:#168a76;font-size:.9em}#lxdex .skb.tal .ic{border-color:#1f9c86;background:#e2f8f1}'+
'#lxdex .skb .ic img{width:80%;height:80%;object-fit:contain}',
'#lxdex .skb b{font-size:1.16em;font-weight:900;color:#1c1840;margin-right:.4em}',
'#lxdex .skb u{text-decoration:none;font-size:.78em;font-weight:900;color:#fff;background:#445;border-radius:6px;padding:1px 7px;margin-right:.4em;vertical-align:2px}',
'#lxdex .skb em{font-style:normal;font-size:.78em;font-weight:800;color:#fff;border-radius:6px;padding:1px 7px;margin-right:.3em;vertical-align:2px;white-space:nowrap}',
'#lxdex .skb small{font-size:.8em;font-weight:700;color:#667;white-space:nowrap}',
'#lxdex .skb p{margin:1px 0 0;font-weight:700;line-height:1.32;color:#333}',
'#lxdex .skx{display:inline-flex;align-items:center;gap:.35em;vertical-align:middle;white-space:nowrap;font-size:.84em;font-weight:800;color:#3a2a6a;background:#f3eeff;border:1.5px solid #d6c8f5;border-radius:99px;padding:1px .7em;margin-left:.2em}',
'#lxdex .skx .br{display:inline-block;width:4.2em;height:.5em;border-radius:99px;background:#ddd3f3;overflow:hidden}#lxdex .skx .br i{display:block;height:100%;background:linear-gradient(90deg,#7c5cf0,#b79cff)}',
'#lxdex .skx .pp{display:inline-block;width:.7em;height:.7em;border-radius:50%;border:2px solid #e0a020;background:#fff;margin-left:.12em}#lxdex .skx .pp.on{background:#ffb820}#lxdex .skx .pp:last-of-type{margin-right:.25em}',
'#lxdex .skx button{height:2.9em;min-width:7.5em;padding:0 .8em;border-radius:99px;border:2px solid #d99a12;background:linear-gradient(#ffe98a,#ffc93c);color:#3a2600;font-size:1em;font-weight:900;margin:1px -.45em 1px .2em}#lxdex .skx button:disabled{background:#f1e6ea;border-color:#e3b6c4;color:#a88}',
'#lxdex .st.w2 .sk{display:grid;grid-template-columns:1fr 1fr;align-content:start}#lxdex .st.w2 .skb{align-self:stretch;min-width:0}#lxdex .st.w2 .skb>div{min-width:0}#lxdex .st.w2 .skx{display:flex;flex-wrap:wrap;white-space:normal;border-radius:12px;margin:3px 0 0;padding:2px .6em;row-gap:1px}#lxdex .st.w2 .skx button{margin:1px 0 1px auto}',
/* 能力・配點 */
'#lxdex .stw{display:flex;gap:12px;align-items:stretch;height:100%}',
'#lxdex .rad{flex:0 0 250px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;border:2px solid #e3d9f5;border-radius:14px}',
'#lxdex .rad svg{width:236px;height:236px;display:block}',
'#lxdex .rad small{font-size:15px;font-weight:700;color:#667;margin-top:-4px;text-align:center;line-height:1.3}',
'#lxdex .atp{flex:1;min-width:0;background:#1c2430;color:#fff;border-radius:14px;padding:8px 12px;font-size:19px;overflow:auto;touch-action:pan-y}',
'#lxdex .atp .xp{font-size:17px;font-weight:700;color:#cfe0ff;margin-bottom:4px}',
'#lxdex .atp .xp small{font-size:inherit}',
'#lxdex .atp .fm-st{display:none}',   /* 四項能力的數字已經畫在左邊四維圖上 */
'#lxdex .atp .xp,#lxdex .atp .xp *{color:#cfe0ff!important}',
'#lxdex .atp .fm-at .fa span{gap:6px;padding:0 5px}#lxdex .atp .fm-at .fa button{flex:1;width:auto;min-width:0;height:42px;font-size:22px}',
'#lxdex .atp .fm-atb button{min-height:44px;font-size:19px}',
'#lxdex .atp.g .fm-atb:has(#fmPot){display:none}',   /* 免登入沒有重置藥水可用 ⇒ 平常不顯示那一排(加點時的「確認／取消」照常顯示) */
/* 裝備 */
'#lxdex .eqw{font-size:18px;color:#333}',
'#lxdex .eqw .eqg{gap:8px}#lxdex .eqw .eqs{min-height:86px;font-size:17px;border-radius:12px}#lxdex .eqw .eqs small{font-size:15px}#lxdex .eqw .eqs b{font-size:16px}',
'#lxdex .eqw .eqr{font-size:17px}#lxdex .eqw .eqr .mb{min-height:44px;font-size:17px;padding:4px 14px}#lxdex .eqw .eqr small{font-size:15px}#lxdex .eqw .eqh{font-size:15px}#lxdex .eqw .eqpt{font-size:17px}',
'#lxdex .eqn0{margin:10px 0 0;padding:8px 12px;border-radius:12px;background:#fff7dc;border:2px solid #f0d27a;font-size:18px;font-weight:700;line-height:1.5;color:#5a3a00}',
/* 迷宮原畫面上加的入口鈕 */
'#form .dexB.dexIn{position:static;width:100%;margin:6px 0 0;padding:6px 10px;font-size:16px}.dexB{white-space:nowrap}#form .dexB{position:absolute;top:10px;right:104px;z-index:3;padding:6px 16px;font-size:17px;font-weight:700;background:linear-gradient(#ffe98a,#ffc93c);border:2px solid #d99a12;color:#3a2600;border-radius:8px;cursor:pointer;min-height:40px;font-family:inherit}'
,'#lxdex .cnt{cursor:pointer}',
'#lxdex .gl{position:absolute;inset:0;z-index:40;background:linear-gradient(180deg,var(--b1),#fff 40%);display:flex;flex-direction:column}',
'#lxdex .gl .gh{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:14px 18px 10px;border-bottom:3px solid var(--b2)}',
'#lxdex .gl .gh .bk{position:static}',
'#lxdex .gl .gh b{font-size:28px;font-weight:900;color:var(--t);margin:0 8px}',
'#lxdex .gl .gh .gf{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
'#lxdex .gl .gh .gf span{font-size:19px;font-weight:800;color:#777;margin-left:6px}',
'#lxdex .gl .gh .gf button{height:42px;padding:0 13px;border-radius:99px;border:2px solid var(--a);background:#fff;color:var(--t);font-size:19px;font-weight:800}',
'#lxdex .gl .gh .gf button.on{background:var(--a);color:#fff}',
'#lxdex .gl .gh input{height:42px;width:200px;border-radius:99px;border:2px solid var(--a);padding:0 16px;font:inherit;font-size:19px}',
'#lxdex .gl .gh .gn{margin-left:auto;font-size:20px;font-weight:900;color:var(--t)}',
'#lxdex .gl .gg{flex:1;min-height:0;overflow-y:auto;padding:14px 18px 30px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;align-content:start;touch-action:pan-y}',
'#lxdex .gl .gc{position:relative;height:178px;border-radius:16px;border:3px solid #d8d8e8;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 4px 8px;font:inherit;color:#1c1840;box-shadow:0 3px 0 #0002;overflow:hidden}',
'#lxdex .gl .gc:hover,#lxdex .gl .gc:focus{border-color:var(--a);transform:translateY(-2px)}',
'#lxdex .gl .gc.cur{border-color:var(--a);box-shadow:0 0 0 3px var(--b2)}',
'#lxdex .gl .gc.lk i,#lxdex .gl .gc.lk .grr,#lxdex .gl .gc.lk .gcl{filter:grayscale(1);opacity:.55}#lxdex .gl .gc.lk{background:#eee!important;border-color:#c9c9d2}#lxdex .gl .gc.lk .gnm,#lxdex .gl .gc.lk .glv{color:#8a8a98}#lxdex .gl .glk{position:absolute;top:50%;left:50%;transform:translate(-50%,-90%);z-index:2;background:#3a3a48e6;color:#fff;font-weight:900;font-size:13px;border-radius:10px;padding:2px 8px;white-space:nowrap}#lxdex .gl .gc i{width:96px;height:96px;background-repeat:no-repeat;background-position:0 0;background-size:400% auto;image-rendering:auto;margin-bottom:4px}',
'#lxdex .gl .gc .gnm{font-size:18px;font-weight:900;line-height:1.15;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'#lxdex .gl .gc .glv{font-size:15px;font-weight:800;color:#666}',
'#lxdex .gl .gc .grr{position:absolute;left:6px;top:6px;font-size:14px;font-weight:900;padding:2px 8px;border-radius:99px;color:#fff}',
'#lxdex .gl .gc .gcl{position:absolute;right:6px;top:6px;font-size:13px;font-weight:900;padding:2px 7px;border-radius:99px}',
'#lxdex .gl .gc .gtm{position:absolute;right:6px;top:30px;font-size:13px;font-weight:900;color:#fff;background:#e08a00;padding:1px 6px;border-radius:99px}',
'#lxdex .gl .g0{grid-column:1/-1;text-align:center;font-size:22px;color:#888;padding:40px}'
].join('\n');

function $(i){return D.getElementById(i)}
/* 立繪：先查試玩版的小表(mzt_data.js，LV10／LV20 造型優先、不用 Q 版)，沒有再用迷宮自己的頭像圖 */
var NM=null;/* ★ 12-20 老師「英雄圖鑑的立繪新增動畫播放的功能(同主遊戲)，可以欣賞該皮膚的爆發動畫」：資料 mz_bvdb.js(由主遊戲 _BURST_VIDEO_DB 產生) */
function bvOf(k){try{if(!NM)picOf(k);var B=window.MZ_BVDB||{};return B[NM[k]]||B[HD[k].n]||''}catch(e){return ''}}
/* ★ 12-25 老師「欣賞動畫大小姐沒有聲音」：主遊戲的爆發語音、補播音效、字幕另外放在 burst_voice_db.js，迷宮原本只播影片 ⇒ 這裡一起播(時間表同主遊戲：lead＝語音先行毫秒、at＝影片開始後第幾毫秒補播音效) */
var bvAu=[],bvTm=[];
function bvVoice(k){var B=window._BURST_VOICE_DB||{},n=NM&&NM[k],x=(n&&B[n])||B[HD[k].n];var si=window.MZ_BVSKIN&&(window.MZ_BVSKIN[n]||window.MZ_BVSKIN[HD[k].n]);return x&&(si&&x.skins&&x.skins[si]||x.burst)||null}
(function(){if(window._BURST_VOICE_DB||D.getElementById('lxBvDb'))return;var s=D.createElement('script');s.id='lxBvDb';s.src='../burst_voice_db.js?v='+(window.MZ_TEST_VER||'');D.head.appendChild(s)})();
function bvHush(){bvTm.forEach(clearTimeout);bvTm=[];bvAu.forEach(function(a){try{a.pause();a.removeAttribute('src');a.load()}catch(e){}});bvAu=[]}
function bvStop(){bvHush();var o=$('lxBv');if(!o)return;var v=o.querySelector('video');try{v.pause();v.removeAttribute('src');v.load()}catch(e){}o.remove()}
function bvPlay(k){var u=bvOf(k),cf=el&&el.querySelector('.cardf');if(!u||!cf)return;bvStop();var o=D.createElement('div');o.id='lxBv';o.innerHTML='<video playsinline preload="auto"></video><button class="bvX" aria-label="關閉">✕</button><span class="bvT">載入中…</span>';cf.appendChild(o);
 var v=o.querySelector('video'),vol=1,vo=bvVoice(k),au=null,lead=0,alive=function(){return $('lxBv')===o},done=function(){if(alive())bvStop()};v.src=u;try{vol=Math.max(0,Math.min(1,(A.sfxVol!=null?A.sfxVol:1)));v.volume=vol}catch(e){}
 if(vo){var mk=function(f){var a=new Audio('../'+f);a.preload='auto';a.volume=vol;bvAu.push(a);return a},once=0;
  if(vo.file&&vol>0&&!A.voiceOff){au=mk(vo.file);lead=Math.min(1000,+vo.lead||0)}
  /* iPad：補播的音效要在點按當下先「靜音播一下」解鎖，時間到才放得出來 */
  var fx=(vol>0&&vo.at||[]).map(function(e){var a=mk(e[0]);a.muted=true;var p=a.play(),ok=function(){if(!a._go){a.pause();try{a.currentTime=0}catch(_){}a.muted=false}};if(p&&p.then)p.then(ok,function(){a.muted=false});return [a,+e[1]||0]});
  var say=function(){if(!au||au._on)return;au._on=1;var p=au.play();if(p&&p.catch)p.catch(function(){au.ended_=1})};
  if(vo.ja||vo.zh){var sb=D.createElement('div');sb.className='bvS';[vo.ja,vo.zh].forEach(function(t,i){if(!t)return;var d=D.createElement(i?'small':'b');d.textContent=t;sb.appendChild(d)});o.appendChild(sb)}
  if(lead)say();
  v.addEventListener('playing',function(){if(once)return;once=1;say();fx.forEach(function(x){bvTm.push(setTimeout(function(){var a=x[0];a._go=1;a.muted=false;try{a.currentTime=0}catch(_){}var p=a.play();if(p&&p.catch)p.catch(function(){})},x[1]))})})}
 v.oncanplay=function(){var t=o.querySelector('.bvT');if(t)t.remove()};v.onended=function(){var t0=Date.now(),w=function(){if(!alive())return;if(au&&au._on&&!au.ended_&&!au.ended&&!au.paused&&Date.now()-t0<3000)return void setTimeout(w,120);done()};setTimeout(w,350)};v.onerror=function(){var t=o.querySelector('.bvT');if(t)t.textContent='動畫載入失敗，請稍後再試';setTimeout(done,1800)};
 o.querySelector('.bvX').onclick=function(e){e.stopPropagation();done()};o.onclick=function(e){e.stopPropagation()};var go=function(){if(!alive())return;var p=v.play();if(p&&p.catch)p.catch(function(){if(!alive())return;v.muted=true;v.play().catch(function(){})})};if(lead)bvTm.push(setTimeout(go,lead));else go()}
function picOf(k){if(!NM){NM={};var L=window.MZ_READY_LIST||{};for(var n in L)NM[L[n]]=n}var P=window.__mzLabPics||{},f=P[NM[k]]||P[HD[k].n];return f?'../'+encodeURIComponent(f):heroPic(k)}
function inRun(){try{return !!(A.S0&&A.S0.team&&!A.S0.dead&&!A.S0.won)}catch(e){return false}}
function teamIdx(k){try{if(inRun())return A.S0.team.findIndex(function(t){return t.k===k})}catch(e){}return -1}
function match(k){if(filt==='all')return true;if(CLS[filt])return HD[k].cls===filt;return (HROLE[k]||[]).indexOf(filt)>=0}
var lesson=null,pvK=null;   /* ★ 12-20 老師「英雄圖鑑清單中點未解鎖的英雄也要能到那一頁預覽」：pvK＝正在預覽的未解鎖英雄 */
function lkOf(k){try{return !canUse(k)}catch(e){return true}}
function list(){if(lesson)return [lesson.k];var a=HKEYS.filter(function(k){try{return (canUse(k)||k===pvK)&&match(k)}catch(e){return false}});
  /* 排序：隊伍裡的排最前面，其他照迷宮原本的順序 */
  var tm=inRun()?A.S0.team.map(function(t){return t.k}):A.teamK.slice();
  return tm.filter(function(k){return a.indexOf(k)>=0}).concat(a.filter(function(k){return tm.indexOf(k)<0}))}
function maxes(){if(MX)return MX;MX={hp:1,atk:1,sp:1,spd:1};HKEYS.forEach(function(k){var d=HD[k];['hp','atk','sp','spd'].forEach(function(f){MX[f]=Math.max(MX[f],+d[f]||0)})});return MX}

function fit(){if(!el)return;var vw=innerWidth,vh=innerHeight,ph=vh<=520||vw<900,k=ph?Math.min(vw/1040,vh/500):Math.min(vw/1280,vh/640),   /* ★ T1218ak 12-19 老師手機回報：圖鑑字太小 ⇒ 手機用較小的版面基準，整體放大約三成 */st=el.firstChild;st.style.width=vw/k+'px';st.style.height=vh/k+'px';st.style.transform='scale('+k+')';st.classList.toggle('w2',!ph&&vw/vh>=1.9);st.classList.toggle('ph',ph)}   /* ★ 12-14 手機橫放(很寬很扁)：招式改排兩欄，字才不用縮到看不清 */

/* 四維圖：血量／攻擊／速度／特技，跟「全部英雄裡最高的」比；按 ＋ 預覽時多畫一圈虛線 */
function radar(k){var Q=hStats(k),M=maxes(),p2={},has=0;AT_K.forEach(function(f){var a=(A.fmAdd&&A.fmAdd.k===k&&A.fmAdd[f])||0;has+=a;p2[f]=Q.p[f]+a});var N=atStats(HD[k],p2,Q.L);
  var F=[['hp','❤ 血量'],['atk','⚔ 攻擊'],['spd','💨 速度'],['sp','✦ 特技']],cx=118,cy=118,r=74;
  var pt=function(i,v){var a=-Math.PI/2+i*Math.PI/2;return (cx+Math.cos(a)*r*v).toFixed(1)+','+(cy+Math.sin(a)*r*v).toFixed(1)};
  var nv=function(S,f){return Math.max(.12,Math.min(1,(+S[f]||0)/(M[f]*1.2)))};
  var poly=function(S){return F.map(function(x,i){return pt(i,nv(S,x[0]))}).join(' ')};
  var h='<svg viewBox="0 0 236 236">';
  [1,.66,.33].forEach(function(v){h+='<polygon points="'+F.map(function(x,i){return pt(i,v)}).join(' ')+'" fill="'+(v===1?'#f6f2ff':'none')+'" stroke="#cfc4ea" stroke-width="1.5"/>'});
  F.forEach(function(x,i){h+='<line x1="'+cx+'" y1="'+cy+'" x2="'+pt(i,1).split(',')[0]+'" y2="'+pt(i,1).split(',')[1]+'" stroke="#cfc4ea" stroke-width="1.5"/>'});
  if(has)h+='<polygon points="'+poly(N)+'" fill="rgba(255,190,40,.28)" stroke="#e09a10" stroke-width="3" stroke-dasharray="6 4"/>';
  h+='<polygon points="'+poly(Q)+'" fill="var(--c)" fill-opacity=".55" stroke="var(--a)" stroke-width="3.5" stroke-linejoin="round"/>';
  var LP=[[cx,20,'middle'],[232,cy-4,'end'],[cx,222,'middle'],[4,cy-4,'start']];
  F.forEach(function(x,i){var f=x[0],ch=N[f]!==Q[f];h+='<text x="'+LP[i][0]+'" y="'+LP[i][1]+'" text-anchor="'+LP[i][2]+'" font-size="15" font-weight="900" fill="#2a2050">'+x[1]+'</text><text x="'+LP[i][0]+'" y="'+(LP[i][1]+(i===2?-17:17))+'" text-anchor="'+LP[i][2]+'" font-size="16" font-weight="900" fill="'+(ch?'#c8780a':'var(--t)')+'">'+Q[f]+(ch?'→'+N[f]:'')+'</text>'});
  return h+'</svg>'}

function areaBtn(slot){
 return '<button type="button" data-area="'+slot+'" style="float:right;margin-left:6px;font:inherit;font-size:max(17px,.85em);font-weight:bold;background:#fff7da;color:#714510;border:2px solid #e2b559;border-radius:20px;padding:5px 12px">◎ 範圍預覽</button>'
}
function areaSvg(a){
 const shape=a.shape,center=['self','all','cross'].includes(shape),x=center?180:46,y=100
 const tint={ally:'#67f4bb',foe:'#ffa983',both:'#ead1ff',caster:'#85e6ff'}[a.side]||'#ffe48a'
 const circle=(u,v,r)=>'<circle cx="'+u+'" cy="'+v+'" r="'+r+'"/>'
 const w=Math.min(76,Math.max(16,Math.round((a.width||48)/(a.r||240)*(center?82:260))))
 const rad=Math.min(179.9,(a.angle||80)/2)*Math.PI/180
 const len=Math.min(255,85/Math.sin(Math.min(rad,Math.PI/2)))
 const dx=x+len*Math.cos(rad),dy=len*Math.sin(rad)
 const shapes={
  ground:circle(236,y,74)+'<path d="M220 100h32M236 84v32"/>',
  target:circle(236,y,74)+circle(236,y,18),
  self:circle(x,y,a.side==='caster'?22:84),
  line:'<rect x="46" y="'+(100-w/2)+'" width="264" height="'+w+'" rx="4"/>',
  cone:'<path d="M46 100L'+dx+' '+(y-dy)+'A'+len+' '+len+' 0 '+(rad>Math.PI/2?1:0)+' 1 '+dx+' '+(y+dy)+'Z"/>',
  cross:'<path d="M'+(180-w/2)+' 16h'+w+'v'+(84-w/2)+'h'+(84-w/2)+'v'+w+'h-'+(84-w/2)+'v'+(84-w/2)+'h-'+w+'v-'+(84-w/2)+'h-'+(84-w/2)+'v-'+w+'h'+(84-w/2)+'Z"/>',
  all:'<rect x="12" y="12" width="336" height="176" rx="21"/>',
  single:circle(236,y,22),
  random:''
 }
 const spots=center?[[180,42],[238,100],[180,158],[122,100],[293,45],[67,148]]:[[236,100],[200,65],[273,135],[140,100],[150,164],[310,36]]
 let marks=''
 if(a.side!=='caster')spots.forEach(([u,v],i)=>{
  const hit={all:true,random:[0,3,5,1,4,2].indexOf(i)<Math.min(a.count||1,6),single:i===0,self:i<4,cross:i<4,line:Math.abs(v-y)<w/2,cone:Math.hypot(u-x,v-y)<=len&&Math.abs(Math.atan2(v-y,u-x))<=rad,target:i<3,ground:i<3}[shape]
  const ally=a.side==='ally'||a.side==='both'&&i%2
  marks+='<g transform="translate('+u+' '+v+')" opacity="'+(hit?1:.4)+'">'+(hit&&shape==='random'?'<circle r="18" stroke="'+tint+'" fill="none" stroke-width="2" stroke-dasharray="4 3"/>':'')+'<circle r="10" stroke="#fff" stroke-width="2" fill="'+(hit?ally?'#119169':'#dc533d':'#556781')+'"/><path d="'+(ally?'M-5 0h10M0 -5v10':'M-4 -4l8 8M-4 4l8 -8')+'" stroke="white" stroke-width="2.5"/></g>'
 })
 return '<svg viewBox="0 0 360 200" style="display:block;width:100%;max-height:44vh;margin:8px auto" aria-hidden="true"><defs><pattern id="lxGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#577088" opacity=".5" fill="none"/></pattern></defs><rect width="360" height="200" rx="16" fill="#203455"/><rect width="360" height="200" rx="16" fill="url(#lxGrid)"/><g fill="'+tint+'" fill-opacity=".24" stroke="'+tint+'" stroke-width="2">'+shapes[shape]+'</g>'+marks+'<g transform="translate('+x+' 100)"><circle r="14" fill="#ffd351" stroke="#fff" stroke-width="2"/><path d="M-5 -8L9 0L-5 8Z" fill="#694001"/></g></svg>'
}
function showArea(k,b){
 const slot=b.dataset.area,a=window.mzArea?.(k,slot)
 if(!a)return toast('暫時無法取得範圍資料',1500)
 const panel=D.createElement('div')
 panel.id='lxArea'
 panel.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#121d38a6;z-index:100;touch-action:pan-y'
 const side={ally:'友方',foe:'敵方',both:'敵我雙方',caster:'自身'}[a.side]
 const info=[side,a.label]
 if(a.side!=='caster'&&a.r>0&&!['all','single','random'].includes(a.shape))info.push((['cone','line'].includes(a.shape)?'長度 ':'半徑 ')+Math.round(a.r))
 if(a.width>0&&['line','cross'].includes(a.shape))info.push('寬 '+Math.round(a.width))
 if(a.shape==='cone')info.push(a.angle+'°')
 if(a.count>1&&['single','random'].includes(a.shape))info.push(a.count+' 次')
 if(a.shape==='single'&&a.r>0)info.push('施放距離 '+Math.round(a.r))
 if(['random','all'].includes(a.shape))info.push('本場戰鬥')
 if(a.extra)info.push(a.extra)
 if(slot==='tal'||HD[k][slot]?.p)info.push('依說明條件觸發')
 const name=slot==='tal'?'天賦':HD[k][slot].n
 panel.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="lxAreaTitle" style="width:min(92vw,450px);max-height:92vh;box-sizing:border-box;overflow:auto;touch-action:pan-y;padding:14px;background:#fff9e8;border:3px solid #e3af4e;border-radius:22px;box-shadow:0 6px 0 #865225;color:#243654;text-align:center;font-size:16px"><button type="button" aria-label="關閉預覽" style="float:right;background:#28375a;border-radius:50%;color:white;font-size:24px;width:44px;height:44px;border:none">×</button><strong id="lxAreaTitle" style="font-size:20px">'+esc(HD[k].n+' · '+name)+'</strong><div style="color:#85531e;font-weight:bold">'+esc(info.join(' · '))+'</div>'+areaSvg(a)+'<b>🟡 施放者　＋ 友方　× 敵方</b><div>亮色表示受影響的目標'+(a.shape==='random'?'，隨機目標僅為示例':'')+'</div><small>示意圖以基礎範圍呈現。智慧與詠唱可擴大範圍型技能的作用區域。</small></section>'
 const exit=panel.querySelector('button')
 const dismiss=()=>{panel.remove();if(b.isConnected)b.focus({preventScroll:true})}
 for(const ev of ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','wheel','contextmenu'])panel.addEventListener(ev,e=>e.stopPropagation())
 panel.onclick=e=>{e.stopPropagation();if(e.target===panel||e.target===exit)dismiss()}
 el.appendChild(panel);exit.focus({preventScroll:true})
}
function skHtml(k){var d=HD[k],h='',P=null;try{if(window.__mzGear&&window.__mzGear.skParts)P=window.__mzGear.skParts(k)}catch(e){}   /* ★ 12-14 等級、經驗條接在各自說明的後面 */
  [['s1','技能一'],['s2','技能二'],['bu','爆發']].forEach(function(x){var s=d[x[0]];if(!s)return;var q=skI(s),ty=s.p?TYN.pas:(TYN[q[1]]||TYN.atk),ch='';
    try{if(A.skillChants(d,x[0])){var t=chTier(s.n);ch='<em style="background:#6a4fc0">'+CH_TN[t]+(t===3?' 必須詠唱 ':' 詠唱 ')+CH_TB[t]+' 秒</em>'}}catch(e){}
    const burst=x[0]==='bu',energy=burst?10:(s.c||0),seconds=burst?120:(window.MZ_SKCD?window.MZ_SKCD(s):s.c)
    const note='消耗 '+energy+' 點能量，冷卻 '+seconds+' 秒'+(burst?'。進迷宮先冷卻一次，能量滿才能施放，施放後歸零。':'')
    const cost=s.p&&!burst?'<span class="skillFee">自動生效</span>':'<span class="skillFee" role="img" aria-label="'+note+'" title="'+note+'">🔷'+energy+' ⌛'+seconds+'秒</span>'
    h+='<div class="skb '+x[0]+'" style="--k:'+ty[1]+'"><span class="skillBadge"><span class="ic">'+skIcH(k,x[0],q[0])+'</span>'+cost+'</span><div>'+areaBtn(x[0])+'<u>'+x[1]+'</u><b>'+esc(s.n)+'</b><em style="background:'+ty[1]+'">'+ty[0]+'</em>'+ch+'<p>'+mzSec(s.d)+(P?' '+(x[0]==='bu'?P.bu:s.p?'':(P[x[0]]||P.sk)):'')+'</p></div></div>'});
  if(d.tal)h+='<div class="skb tal" style="--k:#1f9c86"><span class="ic">✨</span><div>'+areaBtn('tal')+'<u>天賦</u><p>'+mzSec(d.tal)+(P?' '+P.tal:'')+'</p></div></div>';
  var gx='';try{if(window.__mzGear&&!P)gx=window.__mzGear.skExtra(k)}catch(e){}
  return gx+'<div class="sk">'+h+'</div>'}

function stHtml(k){
  if(lesson)return '<div class="stw"><div class="rad" style="color:#362857;font-size:21px;text-align:center;line-height:1.55"><img src="../muzha-test/img/angel_joy_m.webp" alt="" width="88"><div>'+lesson.hint()+'</div></div><div class="atp">'+fmAtHtml(k,true,2,lesson)+'</div></div>';
  var xp='';try{xp=mzXpHtml({k:k})}catch(e){}
  var r4='',pre=null;try{if(A.fmAdd&&A.fmAdd.k===k)pre=A.fmAdd;if(window.__mzGear&&window.__mzGear.radarHtml)r4=window.__mzGear.radarHtml(k,pre)}catch(e){}
  return '<div class="stw"><div class="rad">'+(r4?r4+window.__mzGear.radarNote():radar(k)+'<small>跟全部英雄裡最高的比<br>越外面越強</small>')+'</div><div class="atp'+(inRun()?'':' g')+'">'+(xp?'<div class="xp">'+xp+'</div>':'')+fmAtHtml(k,true,inRun()?(atOpen(k)?2:1):0)+'</div></div>'}

function eqPane(k){if(window.__mzGear&&window.__mzGear.dexPane)return window.__mzGear.dexPane(k);var i=teamIdx(k);
  if(i>=0)return '<div class="eqw">'+eqHtml(i)+'</div>';
  return '<div class="eqw"><div class="eqg">'+EQ_SL.map(function(s){return '<button class="eqs em" disabled><small>'+s[2]+' '+s[1]+'</small><span class="eqe">空</span></button>'}).join('')+'</div>'
    +'<p class="eqn0">'+(inRun()?'🎒 這位英雄不在這一局的隊伍裡，所以不能穿裝備。':'🎒 裝備要進迷宮才拿得到：開寶箱、打倒 BOSS 都有機會。<br>進迷宮後回到這裡，就可以幫隊伍裡的英雄穿上、卸下、互相交換。')+'</p></div>'}

function draw(anim){if(!el)return;var L=list();if(!L.length){filt='all';L=list()}if(L.indexOf(cur)<0)cur=L[0];if(tab==='sg'&&!sgInfo(cur))tab='sk';if(tab==='cs'&&!cstOk(cur))tab='sk';if(!lesson)try{if(!(window.mzSigIntro&&window.mzSigIntro(cur))&&window.mzPracticeAsk)setTimeout(function(){try{window.mzPracticeAsk(cur)}catch(e){}},300)}catch(e){}   /* ★ T1218au 第一次看到這隻英雄先跳說明頁 */
  var k=cur,d=HD[k],th=TH[d.cls]||TH.m,st=el.firstChild,i=L.indexOf(k),lv=mzHLv(k),ti=teamIdx(k),run=inRun(),inT=run?ti>=0:A.teamK.indexOf(k)>=0,roles=[d.cls].concat(HROLE[k]||[]),fr=0;
  if(lesson){fr=lesson.left;lv=lesson.L}else try{fr=ptsFree(k)}catch(e){}
  ['c','a','t','b','b1','b2'].forEach(function(x){st.style.setProperty('--'+x,th[x])});
  var pos='',pic='';try{pos=heroPos(k)}catch(e){}try{pic=picOf(k)}catch(e){}   /* 免登入模式有些英雄沒有立繪檔 ⇒ 卡片改放大的走路小人 */
  var nm=esc(d.n),nc=d.n.length>9?' xl':d.n.length>6?' lg':'',bagN=0;
  try{if(ti>=0)bagN=(A.S0.gearBag||[]).length}catch(e){}
  var cls=anim>0?' inR':anim<0?' inL':'',LK=lkOf(k);if(LK&&(tab==='st'||tab==='eq'))tab='sk';
  bvStop();
  var restore=window.mzScroll(st);st.innerHTML='<div class="bg"></div>'
   +'<button class="bk" data-a="x">← 返回</button>'
   +'<div class="flt">'+HFILT.map(function(f){return '<button data-f="'+f[0]+'"'+(f[0]===filt?' class="on"':'')+'>'+f[1]+'</button>'}).join('')+'</div>'
   +'<button class="cnt" data-a="grid" title="全部英雄清單">☰ '+(i+1)+' / '+L.length+'　全部英雄</button>'
   +'<button class="nav pv" data-a="p" aria-label="上一位">◀</button><button class="nav nx" data-a="n" aria-label="下一位">▶</button>'
   +'<div class="L'+cls+'"><div class="moon"></div><div class="cw"><div class="cardf'+(pic?'':' np')+'">'+(pic?'<img src="'+pic+'" alt=""'+(pos?' style="object-position:'+pos+'"':'')+' onerror="this.parentNode.classList.add(\'np\')">':'')+'<i class="big" style="background-image:url('+imU('h_'+k+'_walk')+')"></i><div class="shine"></div></div>'
   +(bvOf(k)?'<button class="bvB'+(LK?' off':'')+'" data-a="bv" title="'+(LK?'解鎖這位英雄後就能欣賞動畫':'欣賞這位英雄的爆發動畫')+'">🎬 欣賞動畫</button>':'')   /* ★ 老師 12-21 動畫直接開放：沒有影片的不再顯示「動畫日後開放」灰鈕 */+'<div class="walk" style="'+(window.hsSty?window.hsSty(k):'')+'"><i class="sh"></i><i class="wk" style="background-image:url('+imU('h_'+k+'_walk')+')"></i></div></div></div>'
   +'<div class="R'+cls+'"><div class="nmr"><div class="nm'+nc+'">'+nm+'</div><div class="lv">⭐ 幻境 Lv.'+lv+'</div></div>'
   +'<div class="tags">'+roles.map(function(r){return '<span class="chip">'+(CLS[r]?CLS[r].n:ROLEN[r]||r)+'</span>'}).join('')+(LK?'<span class="chip lkp">🔒 未解鎖・預覽中</span>':'')+(inT?'<span class="chip tm">'+(run?'隊伍第 '+(ti+1)+' 位':(k===A.leader?'★ 隊長':'✔ 在隊伍裡'))+'</span>':'')+(run||from==='preset'||LK?'':'<span class="act">'+(inT?'<button class="out" data-a="out">移出隊伍</button>':'<button data-a="in">＋ 加入隊伍（'+A.teamK.length+'/4）</button>')+'</span>')+'</div>'
   +'<div class="tabs"><button data-t="sk"'+(tab==='sk'?' class="on"':'')+'>🌲 招式</button>'+(LK?'':'<button data-t="st"'+(tab==='st'?' class="on"':'')+'>📊 能力・配點'+(fr>0?'<em>+'+fr+' 點</em>':'')+'</button><button data-t="eq"'+(tab==='eq'?' class="on"':'')+'>🛡 裝備'+(bagN?'<em>'+bagN+'</em>':'')+'</button>')+(sgInfo(k)?'<button data-t="sg"'+(tab==='sg'?' class="on"':'')+'>🌟 專屬玩法</button>':'')+(cstOk(k)?'<button data-t="cs"'+(tab==='cs'?' class="on"':'')+'>✨ 命星'+cstBadge(k)+'</button>':'')+'</div>'
   +'<div class="pane" id="dxPane">'+paneOf(k)+'</div>'
   +'</div>';
restore();  bind(k,ti);
  fitSkills();
  /* 走路小人：正面→側面→背面輪流走 */
  clearInterval(rowT);var row=0;rowT=setInterval(function(){var w=el&&el.querySelector('.walk .wk');if(!w)return;row=(row+1)%3;w.style.backgroundPositionY=(-96*[0,2,1][row])+'px'},2600)}

/* ★ 12-19 老師：所有英雄的專屬玩法都放進英雄圖鑑的分頁(資料同第一次點英雄跳出的說明頁 SIG_INFO) */
/* ★ 12-20 命星分頁(SSR／UR)：內容由 game.html 的 MZ_CSTUI 產生 */
function cstOk(k){try{return !!(window.MZ_CSTUI&&window.MZ_CSTUI.html(k))}catch(e){return false}}
function cstBadge(k){try{var n=window.MZ_CSTS.of(k);return n?'<em>'+n+'/6</em>':''}catch(e){return ''}}
function paneOf(k){return tab==='sk'?skHtml(k):tab==='st'?stHtml(k):tab==='sg'&&sgInfo(k)?sgHtml(k):tab==='cs'&&cstOk(k)?window.MZ_CSTUI.html(k):eqPane(k)}
window.__mzDexRedraw=function(){try{if(isOpen())draw(0)}catch(e){}};
function sgInfo(k){var M=window.MZ_SIG;return M&&M.info&&M.info[k]||null}
function sgHtml(k){var M=window.MZ_SIG,I=sgInfo(k),d=A.HD[k]||{},h='';
 h+='<div class="sgTab"><div class="sgTL"><p class="sgTr">🎯 戰鬥定位：<b>'+I.role+'</b></p><p class="sgTf">✨ 特色：'+I.feat+'</p>';
 try{h+='<h4>⚔️ 核心玩法</h4><ul class="sgTs">'+M.line(d.s1)+M.line(d.s2)+(d.bu?'<li>'+M.ty(d.bu)+'<b>'+d.bu.n+'</b>（爆發）</li>':'')+'</ul>'}catch(e){}
 h+=I.how?'<div class="sgTh"><h4>🌟 專屬玩法</h4><p>'+I.how+'</p><p class="sgTc">🎮 怎麼操作：'+I.ctl+'</p></div>':'<div class="sgTh sgTn"><h4>🌟 專屬玩法</h4><p>製作中，敬請期待！</p></div>';
 var pb=(window.MZPracticeUI?.button(k)||''),hasImg=!!(I.how&&M.img&&M.img.has(k));   /* ★ 老師 12-21「有專屬玩法圖片的，試玩訓練放在圖片下方」 */
 h+=(hasImg?'':pb)+'</div>';if(hasImg)h+='<div class="sgTR"><img src="../muzha-test/img/sig/'+k+'.webp?v=T1218au" alt="專屬玩法遊戲畫面" onerror="this.remove()">'+pb+'</div>';
 return h+'</div>'}
(function(){var st=document.createElement('style');st.textContent='#lxdex .sgTab{display:flex;gap:12px;align-items:flex-start;font-size:16px;line-height:1.5}#lxdex .sgTL{flex:1 1 55%;min-width:0}#lxdex .sgTR{flex:1 1 45%}#lxdex .sgTR img{width:100%;border-radius:10px;border:2px solid #8cc6f0;display:block}#lxdex .sgTR [data-practice]{margin:.6em auto 0!important}#lxdex #dxPane>*{zoom:var(--pz,1)}#lxdex .sgTab p{margin:3px 0}#lxdex .sgTab h4{margin:8px 0 3px}#lxdex .sgTf{background:#fff1cf;border-radius:8px;padding:4px 8px}#lxdex .sgTs{list-style:none;margin:0;padding-left:2px}#lxdex .sgTs li{margin:2px 0}#lxdex .sgTs .sgTy{font-style:normal;font-size:.8em;font-weight:800;color:#fff;border-radius:6px;padding:1px 7px;margin-right:.35em;white-space:nowrap}#lxdex .sgTh{margin-top:8px;background:#eaf6ff;border:2px solid #8cc6f0;border-radius:10px;padding:6px 10px}#lxdex .sgTn{background:#f3f3f3;border-color:#ccc}#lxdex .sgTc{font-weight:700;color:#1d5f8f}@media (max-height:560px){#lxdex .sgTab{font-size:13px;line-height:1.4}}';document.head.appendChild(st)})();
const skillSizes=new Map();
/* ★ 老師 12-21「圖鑑任何分頁都不要捲動且能看到所有內容」：每個分頁內容放不下時整頁等比例縮小(最小 0.55)，內容變動(圖片載入、配點重畫)會自動重算 */
var pzObs=null,pzT=0;
function fitPane(){var p=$('dxPane');if(!p)return;
 if(!pzObs||pzObs.__p!==p){try{pzObs&&pzObs.disconnect()}catch(e){}try{pzObs=new MutationObserver(function(){clearTimeout(pzT);pzT=setTimeout(fitPane,60)});pzObs.__p=p;pzObs.observe(p,{childList:true,subtree:true})}catch(e){}
  p.addEventListener('load',function(e){if(e.target&&e.target.tagName==='IMG'){clearTimeout(pzT);pzT=setTimeout(fitPane,30)}},true)}
 requestAnimationFrame(function(){requestAnimationFrame(function(){if(!p.isConnected)return;
  var ok=function(){return p.scrollHeight<=p.clientHeight+1};
  p.style.setProperty('--pz','1');if(ok())return;
  var lo=55,hi=100;while(lo<hi){var mid=Math.ceil((lo+hi)/2);p.style.setProperty('--pz',String(mid/100));if(ok())lo=mid;else hi=mid-1}
  p.style.setProperty('--pz',String(lo/100))})})}
function fitSkills(){fitPane();
 if(tab!=='sk')return;
 const p=$('dxPane'),s=p.querySelector('.sk');
 if(!s)return;
 const key=cur+'|'+innerWidth+'|'+innerHeight;
 const set=z=>s.style.setProperty('--sf',z+'px');
 set(skillSizes.get(key)||23);
 requestAnimationFrame(()=>{
 if(!s.isConnected||tab!=='sk'||!isOpen())return;
 if(skillSizes.has(key)&&p.scrollHeight<=p.clientHeight+1)return;
 set(23);
 if(p.scrollHeight<=p.clientHeight+1){skillSizes.set(key,23);return}
 let lo=(innerHeight<=520||innerWidth<900)?20:14,hi=22;   /* ★ T1218ak 手機招式說明最小 20(實際約 15px)，放不下就在框裡捲動 */
 while(lo<hi){
  const mid=Math.ceil((lo+hi)/2);set(mid);
  if(p.scrollHeight<=p.clientHeight+1)lo=mid;else hi=mid-1
 }
 set(lo);if(skillSizes.size>=100)skillSizes.clear();skillSizes.set(key,lo);
 })
}
function bind(k,ti){var st=el.firstChild;
  if(lesson){
    st.querySelectorAll('.flt,.cnt,.nav,.act').forEach(b=>b.style.display='none');
    st.querySelectorAll('.tabs button').forEach(b=>b.disabled=true);
    st.querySelector('.bk').onclick=close;
    lesson.bind(st,()=>draw(0),close);
    return
  }
  st.querySelectorAll('[data-area]').forEach(b=>b.onclick=e=>{e.stopPropagation();showArea(k,b)})
  st.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var a=b.getAttribute('data-a');
    if(a==='bv'){if(!bvOf(k)){try{advSfx('sfx-cancel',.4,0)}catch(e){}toast('🎬 '+HD[k].n+' 的動畫日後開放，敬請期待！',2200);return}if(lkOf(k)){try{advSfx('sfx-cancel',.4,0)}catch(e){}toast('🔒 解鎖 '+HD[k].n+' 之後就能欣賞動畫囉！',2200);return}return bvPlay(k)}
    if(a==='x')return close();if(a==='grid')return gridOpen();if(a==='p')return go(-1);if(a==='n')return go(1);
    if(a==='in'){if(A.teamK.length>=4){toast('隊伍滿 4 位了，先移出一位吧！',1800);return}A.teamK.push(k);if(!A.leader)A.leader=k;saveOpt();draw(0)}
    if(a==='out'){A.teamK=A.teamK.filter(function(x){return x!==k});if(A.leader===k)A.leader=A.teamK[0]||null;saveOpt();draw(0)}}});
  st.querySelectorAll('.flt button').forEach(function(b){b.onclick=function(){filt=b.getAttribute('data-f');draw(0)}});
  st.querySelectorAll('.tabs button').forEach(function(b){b.onclick=function(){var t0=b.getAttribute('data-t');if(t0==='eq'&&window.__mzGear&&window.__mzGear.dexReset)window.__mzGear.dexReset();if(tab===t0)return;
    tab=t0;A.TI_SL=null;
    const pane=$('dxPane');
    st.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
    pane.innerHTML=paneOf(k);
    pane.scrollTop=0;bind(k,ti);fitSkills()}});
  if(tab==='sk'){try{if(window.__mzGear)window.__mzGear.skBind(k,st,function(){draw(0)})}catch(e){}}
  if(tab==='st'){try{fmAtBind(k,st,function(){draw(0)})}catch(e){}}
  if(tab==='eq'&&window.__mzGear&&window.__mzGear.dexBind){window.__mzGear.dexBind(k,st,function(){var p=$('dxPane'),y=p?p.scrollTop:0;draw(0);var q=$('dxPane');if(q)q.scrollTop=y});return}
  if(tab==='eq'&&ti>=0){
    st.querySelectorAll('.eqs').forEach(function(b){b.onclick=function(){A.TI_SL=A.TI_SL===b.dataset.s?null:b.dataset.s;draw(0)}});
    st.querySelectorAll('.tie').forEach(function(b){b.onclick=function(){gearEquip(b.dataset.g,+b.dataset.i);draw(0)}});
    st.querySelectorAll('.tiu').forEach(function(b){b.onclick=function(){gearOff(+b.dataset.i,b.dataset.g);draw(0)}});
    st.querySelectorAll('.tisw').forEach(function(b){b.onclick=function(){gearSwap(ti,+b.dataset.j,A.TI_SL);draw(0)}});try{window.mzEqPop&&mzEqPop(st)}catch(e){}}}

/* ★ 12-19 老師：英雄圖鑑新增「全角色清單＋篩選」，點一下直接進那位英雄(參考主遊戲英雄圖鑑的格子清單) */
var RARS=[['all','全部'],['UR','UR'],['SSR','SSR'],['SR','SR'],['R','R']],RARC={UR:'linear-gradient(135deg,#ff6ad5,#ffb347,#6ad5ff)',SSR:'linear-gradient(135deg,#e040fb,#ff9800)',SR:'#e0a800',R:'#3f7fe0'};
var gRar='all',gQ='',gSort='def';
function rarOf(k){try{return ((window.MZT_RAR||{})[HD[k].n])||'SR'}catch(e){return 'SR'}}
function gridList(){var q=gQ.trim().toLowerCase();var a=HKEYS.filter(function(k){try{return match(k)&&(gRar==='all'||rarOf(k)===gRar)&&(!q||HD[k].n.toLowerCase().indexOf(q)>=0)}catch(e){return false}});
  var RO={UR:0,SSR:1,SR:2,R:3},L0=list();
  if(gSort==='lv')a.sort(function(x,y){return (mzHLv(y)|0)-(mzHLv(x)|0)});
  else if(gSort==='rar')a.sort(function(x,y){return RO[rarOf(x)]-RO[rarOf(y)]});
  else if(gSort==='nm')a.sort(function(x,y){return HD[x].n.localeCompare(HD[y].n,'zh-Hant')});
  else a.sort(function(x,y){return L0.indexOf(x)-L0.indexOf(y)});
  /* ★ 12-20 老師「未解鎖的也要顯示，貼上鎖標籤並轉成灰階」：總表列出全部英雄，已解鎖排前面、未解鎖排後面 */
  var U=function(k){try{return canUse(k)?0:1}catch(e){return 1}};a=a.map(function(k,i){return [k,i]}).sort(function(x,y){return U(x[0])-U(y[0])||x[1]-y[1]}).map(function(x){return x[0]});
  return a}
function gridOpen(){var st=el&&el.firstChild;if(!st)return;var g=st.querySelector('.gl');if(!g){g=D.createElement('div');g.className='gl';st.appendChild(g)}
  var run=inRun(),tm=run?A.S0.team.map(function(t){return t.k}):A.teamK;
  var L=gridList();
  g.innerHTML='<div class="gh"><button class="bk" data-g="x">'+(gridHome?'✕ 關閉圖鑑':'← 回圖鑑')+'</button><b>📖 全部英雄</b>'
   +'<div class="gf"><span>職業</span>'+HFILT.map(function(f){return '<button data-gf="'+f[0]+'"'+(f[0]===filt?' class="on"':'')+'>'+f[1]+'</button>'}).join('')+'</div>'
   +'<div class="gf"><span>稀有度</span>'+RARS.map(function(f){return '<button data-gr="'+f[0]+'"'+(f[0]===gRar?' class="on"':'')+'>'+f[1]+'</button>'}).join('')+'</div>'
   +'<div class="gf"><span>排列</span>'+[['def','預設'],['lv','等級高'],['rar','稀有度'],['nm','名字']].map(function(f){return '<button data-gs="'+f[0]+'"'+(f[0]===gSort?' class="on"':'')+'>'+f[1]+'</button>'}).join('')+'</div>'
   +'<input type="search" class="gq" placeholder="🔍 搜尋名字" value="'+esc(gQ)+'"><span class="gn">'+L.length+' 位</span></div>'
   +'<div class="gg">'+(L.length?L.map(function(k){var d=HD[k],r=rarOf(k),th=TH[d.cls]||TH.m,lv=1,ti=tm.indexOf(k);try{lv=mzHLv(k)}catch(e){}
      var lk=false;try{lk=!canUse(k)}catch(e){lk=true}
      return '<button class="gc'+(k===cur?' cur':'')+(lk?' lk':'')+'" data-k="'+k+'" style="background:linear-gradient(180deg,'+th.b1+','+'#fff 70%)"><span class="grr" style="background:'+RARC[r]+'">'+r+'</span>'
       +'<span class="gcl" style="background:'+th.b2+';color:'+th.t+'">'+(CLS[d.cls]?CLS[d.cls].n:'')+'</span>'+(ti>=0?'<span class="gtm">'+(run?'隊伍':k===A.leader?'★隊長':'隊伍')+'</span>':'')
       +(lk?'<span class="glk">🔒 未解鎖</span>':'')+'<i style="background-image:url('+imU('h_'+k+'_walk')+')'+(window.hsSty?window.hsSty(k):'')+'"></i><span class="gnm">'+esc(d.n)+'</span><span class="glv">'+(lk?'尚未解鎖':'Lv.'+lv)+'</span></button>'}).join(''):'<div class="g0">沒有符合的英雄</div>')+'</div>';
  g.querySelector('[data-g=x]').onclick=gridBack;
  g.querySelectorAll('[data-gf]').forEach(function(b){b.onclick=function(){filt=b.dataset.gf;gridOpen.kept=1;gridOpen()}});
  g.querySelectorAll('[data-gr]').forEach(function(b){b.onclick=function(){gRar=b.dataset.gr;gridOpen.kept=1;gridOpen()}});
  g.querySelectorAll('[data-gs]').forEach(function(b){b.onclick=function(){gSort=b.dataset.gs;gridOpen.kept=1;gridOpen()}});
  var inp=g.querySelector('.gq');['keydown','keyup','keypress'].forEach(function(t){inp.addEventListener(t,function(e){e.stopPropagation();if(t==='keydown'&&e.key==='Escape'){inp.blur();gridBack()}})});
  inp.oninput=function(){gQ=inp.value;var p=inp.selectionStart;gridOpen.kept=1;gridOpen();var n=el.firstChild.querySelector('.gq');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}};
  g.querySelectorAll('.gc').forEach(function(b){b.onclick=function(){var k=b.dataset.k;pvK=b.classList.contains('lk')?k:null;if(pvK&&tab!=='sk'&&tab!=='sg'&&tab!=='cs')tab='sk';try{advSfx('sfx-sel',.4,0)}catch(e){}
    /* 跳進那位英雄：清單篩選跟著圖鑑上方的職業篩選，翻頁也只翻符合的 */
    cur=k;A.TI_SL=null;try{A.fmAdd={k:cur,vit:0,str:0,wis:0,agi:0}}catch(e){}gridClose();draw(0)}});
  var c=g.querySelector('.gc.cur'),gg=g.querySelector('.gg');el.firstChild.scrollTop=0;if(c&&gg&&!gridOpen.kept)gg.scrollTop=Math.max(0,c.offsetTop-gg.clientHeight/2+c.offsetHeight/2);gridOpen.kept=0}
function gridClose(){var g=el&&el.firstChild.querySelector('.gl');if(g)g.remove();if(el)draw(0)}
/* ★ 12-20 老師「茶館英雄圖鑑預設打開總表，點進去再翻頁，也可以回到總覽」：從茶館開圖鑑先顯示總表(gridHome)，總表的返回鍵＝關閉圖鑑；英雄頁的「☰ 全部英雄」回總表 */
var gridHome=false;function gridBack(){if(gridHome)close();else gridClose()}
function gridIsOpen(){return !!(el&&el.firstChild.querySelector('.gl'))}

function go(n){var L=list(),i=L.indexOf(cur);if(L.length<2)return;cur=L[(i+n+L.length)%L.length];if(cur!==pvK&&pvK){pvK=null}A.TI_SL=null;try{A.fmAdd={k:cur,vit:0,str:0,wis:0,agi:0}}catch(e){}try{advSfx('sfx-sel',.4,0)}catch(e){}draw(n)}

var warehouseBack=null;
function open(k,src,back,tab0){
  pvK=null;
  if(lesson&&src!=='lesson')return;
  warehouseBack=(src==='warehouse'||src==='preset'||src==='gear')?back:null;
  from=src||'';filt='all';tab=lesson?'st':(tab0||'sk');try{A.TI_SL=null}catch(e){}
  cur=(k&&HD[k])?k:(inRun()?A.S0.team[A.S0.ai||0].k:(A.leader||A.teamK[0]||HKEYS[0]));
  if(!el){el=D.createElement('div');el.id='lxdex';el.appendChild(D.createElement('div')).className='st';D.body.appendChild(el);
    var sx=null;el.addEventListener('pointerdown',function(e){sx=(e.target.closest&&e.target.closest('button,.pane'))?null:e.clientX});
    el.addEventListener('pointerup',function(e){if(sx===null)return;var dx=e.clientX-sx;sx=null;if(Math.abs(dx)>60)go(dx<0?1:-1)})}
  el.style.display='block';try{wasPaused=A.paused;A.paused=true}catch(e){}fit();draw(0);
  gridHome=!k&&!src&&!lesson;if(gridHome)gridOpen()}

function close(){if(!el)return;bvStop();$('lxArea')?.remove();el.style.display='none';clearInterval(rowT);
  if(lesson){lesson=null;from='';A.paused=wasPaused;el.firstChild.innerHTML='';return}
  try{A.TI_SL=null;A.fmAdd={k:null,vit:0,str:0,wis:0,agi:0}}catch(e){}
  try{ /* 回到原本的畫面，並讓它照最新的隊伍／配點／裝備重畫 */
    if(from==='warehouse'||from==='preset'||from==='gear'){var resume=warehouseBack;warehouseBack=null;A.paused=wasPaused;if(resume)resume()}
    else if(from==='ti'&&inRun()){teamInfo(A.TINFO_I)}
    else if($('form')&&$('form').style.display==='flex'){fmDraw()}
    else if(from==='title'&&!A.S0){title()}
    else A.paused=wasPaused}catch(e){}}
function isOpen(){return !!(el&&el.style.display!=='none')}


addEventListener('resize',fit);
addEventListener('keydown',function(e){if(!isOpen())return;var lv=$('lxgLvDlg');if(lv){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();try{lv.close()}catch(_){lv.remove()}}return}   /* ★ T1218q 技能等級預覽開著:Esc 只關預覽、方向鍵不翻頁 */
 if($('lxArea')){e.stopImmediatePropagation();if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();if(e.key==='Escape')$('lxArea').querySelector('button').click()}return}if(window.__mzGear&&window.__mzGear.isOpen()){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();window.__mzGear.close()}return}var k=e.key;if(gridIsOpen()){if(k==='Escape'){e.stopImmediatePropagation();e.preventDefault();gridBack()}else if(/^Arrow/.test(k))e.stopImmediatePropagation();return}if(k==='ArrowLeft'||k==='ArrowRight'||k==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(k==='Escape')close();else go(k==='ArrowLeft'?-1:1)}else if(!/^F\d+$/.test(k))e.stopImmediatePropagation()},true);

/* 在迷宮原本的三個畫面加「📖 英雄圖鑑」入口：種種子畫面、選隊伍畫面、迷宮裡的隊伍詳情 */
function hook(){try{
  var a=$('tF'),h=$('tH');if(a&&h&&!$('dexB1')){var b=D.createElement('button');b.className='mb dexB';b.id='dexB1';b.textContent='🦸 英雄圖鑑';h.parentNode.insertBefore(b,h);b.onclick=function(){open(null,'title')}}
  var f=$('fmB');if(f&&!$('dexB2')){var c=D.createElement('button');c.className='dexB';c.id='dexB2';c.textContent='📖 圖鑑整備';f.parentNode.appendChild(c);c.onclick=function(){var k=null;try{k=A.fmFocus}catch(e){}open(k,'form')}}
  /* ★ T1218o 老師 12-18：「圖鑑整備」放在角色圖片下方，下面才是 目前出戰／移出隊伍／換成這位 等按鈕 */
  var d2=$('dexB2'),bt=D.querySelector('#form .fm-lc .fm-btns');if(d2&&bt&&d2.nextElementSibling!==bt){bt.parentNode.insertBefore(d2,bt);d2.classList.add('dexIn')}
  var x=$('tiX');if(x&&!$('dexB3')){var g=D.createElement('button');g.className='mb dexB';g.id='dexB3';g.textContent='🦸 英雄圖鑑';g.style.cssText='float:right;margin-right:6px';x.parentNode.insertBefore(g,x.nextSibling);g.onclick=function(){var k=null;try{k=A.S0.team[A.TINFO_I].k}catch(e){}open(k,'ti')}}
 }catch(e){}}
(function(){var s=D.createElement('style');s.id='lxdex-css';s.textContent=CSS;D.head.appendChild(s)})();
new MutationObserver(hook).observe(D.body,{childList:true,subtree:true});hook();

window.__mzDexOpen=open;window.__mzDexIsOpen=isOpen;window.__mzDexSk=skHtml;   /* ★ T1218bz 解鎖展示用同一套幻境版技能說明 */
window.__mzDexLesson=function(p){
  if(isOpen())return true;
  const prev=A.paused;
  lesson=p;
  try{open(p.k,'lesson');return true}
  catch(e){console.warn('配點教學改用備援面板',e);if(el)close();lesson=null;A.paused=prev;return false}
};
/* ★ 12-19 老師手機實測：英雄圖鑑技能顯示不完，要有「往下捲」箭頭提醒。圖鑑開著時每 0.4 秒看一次各捲動區：下面還有內容就在該區底部中間顯示跳動的「▼ 往下捲」，捲到底就收起 */
(function(){var st=document.createElement('style');st.textContent='.lxScrH{position:fixed;z-index:2147481000;transform:translateX(-50%);pointer-events:none;background:rgba(40,30,10,.82);color:#ffe27a;font:800 13px/1 system-ui,sans-serif;padding:5px 12px 6px;border-radius:999px;border:2px solid #ffe27a;box-shadow:0 2px 6px rgba(0,0,0,.35);animation:lxScrB 1s ease-in-out infinite;white-space:nowrap}@keyframes lxScrB{50%{transform:translate(-50%,4px)}}';document.head.appendChild(st);
 var pool=[];function tag(i){if(!pool[i]){var t=document.createElement('div');t.className='lxScrH';t.textContent='▼ 往下捲還有';document.body.appendChild(t);pool[i]=t}return pool[i]}
 function tick(){var d=document.getElementById('lxdex'),n=0;if(d&&d.getClientRects().length&&getComputedStyle(d).display!=='none')d.querySelectorAll('.pane,.atp').forEach(function(el){if(!el.getClientRects().length)return;var more=el.scrollHeight-el.clientHeight-el.scrollTop;if(el.scrollHeight<=el.clientHeight+8||more<12)return;var r=el.getBoundingClientRect();if(r.height<60)return;var t=tag(n++);t.style.display='';t.style.left=(r.left+r.width/2)+'px';t.style.top=(r.bottom-30)+'px'});for(var i=n;i<pool.length;i++)pool[i].style.display='none'}
 setInterval(tick,400);document.addEventListener('scroll',tick,true)})();
/* 從試玩版首頁按「英雄圖鑑」進來：迷宮載入好就直接打開 */
if(window.__mzDexAuto){var n=0,t=setInterval(function(){var l=$('load');if((!l||l.style.display==='none')||++n>80){clearInterval(t);open(null,$('tF')?'title':'')}},250)}
})();
