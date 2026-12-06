/* ★ v5.582.0 / 小遊戲 v1.562.0 — 根目錄舊版小遊戲 Service Worker 停用檔
 * 以前根目錄的舊版小遊戲(v1.223.0)會把這支註冊在整個網站的範圍,接手主遊戲的網頁請求並送出快取裡的舊版頁面。
 * 新版小遊戲的 Service Worker 在 minigame/minigame_sw.js,主遊戲是 sw.js。
 * 這支現在只做一件事:安裝後立刻把自己的註冊移除(不攔截任何請求、不動任何快取),主遊戲下次開啟會重新註冊自己的 sw.js。
 */
var MINI_VERSION = 'v1.562.0';
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(self.registration.unregister());
});
