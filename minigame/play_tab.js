// 主遊戲分頁之間沿用原有接手流程。小遊戲必須獨占，不能搶走尚未存好的畫布。
(function () {
  'use strict';
  if (window !== window.top || window.LXPlayTab) return;
  var held = null, waiting = false;
  // 舊瀏覽器用現有的存活查詢，另外協調同時開啟、還沒登入完成的兩個分頁。
  var tab = Date.now().toString(36) + Math.random().toString(36).slice(2);
  var signalKey = 'lxps_play_probe@@device';
  function signal(ticket, to) {
    /* ★ v1.668.0 儲存空間滿了寫不進去也不擋人，只靠存活查詢判斷 */
    try {
      localStorage.setItem(signalKey, JSON.stringify({uid:ticket.uid, mode:ticket.mode,
        from:tab, to:to, nonce:Math.random()}));
    } catch (_) {}
    try { localStorage.removeItem(signalKey); } catch (_) {}
  }
  window.addEventListener('storage', function (e) {
    if (!held || e.key !== signalKey || !e.newValue) return;
    try {
      var m = JSON.parse(e.newValue);
      if (m.uid !== held.uid || m.from === tab || (m.mode === 'shared' && held.mode === 'shared')) return;
      if (m.to) {
        if (m.to === tab && !held.active) held.conflict = true;
      } else if (held.active || tab < m.from) signal(held, m.from);
      else held.conflict = true;
    } catch (_) {}
  });
  function release() {
    var old = held;
    held = null;
    if (old && old.unlock) old.unlock();
  }
  function pause() {
    if (waiting) return;
    release();
    waiting = true;
    var panel = document.createElement('div');
    panel.id = 'lx-play-wait';
    panel.setAttribute('role','alertdialog');
    panel.setAttribute('aria-modal','true');
    panel.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#080c20f5;display:grid;place-items:center;color:white;text-align:center;padding:4vmin;overflow:auto;line-height:1.6;font-size:clamp(17px,2.7vmin,30px)';
    panel.innerHTML = '<section style="max-width:26em;background:#202843;border:3px solid #ffd467;border-radius:1em;padding:1.4em"><strong style="color:#ffd467;font-size:1.3em">這個帳號正在另一個分頁遊玩</strong><p>請先回原分頁存檔。畫圖時請確認作品已備份，再關閉原分頁。</p><button type="button" style="font:inherit;font-weight:bold;background:#267042;color:white;border:2px solid #ffd467;border-radius:.6em;padding:.5em 1em">已關閉原分頁，重新確認</button></section>';
    document.body.appendChild(panel);
    var button = panel.querySelector('button');
    button.onclick = function () { location.reload(); };
    button.focus();
  }
  function enter(uid, mode, probe) {
    if (waiting) return Promise.resolve(false);
    if (held && held.uid === uid) return held.ready;
    release();
    var ticket = held = {uid:uid, mode:mode, active:false};
    ticket.ready = new Promise(function (resolve) {
      function finish(ok) {
        if (held !== ticket) return resolve(false);
        if (!ok) pause();
        else ticket.active = true;
        resolve(ok);
      }
      function fallback() {
        if (ticket !== held) return resolve(false);
        try { signal(ticket, ''); } catch (_) {} /* ★ v1.668.0 通知失敗不永久卡「另一個分頁」，改用存活查詢結果 */
        Promise.all([Promise.resolve().then(probe), new Promise(function (r) { setTimeout(r, 450); })])
          .then(function (result) { finish(!result[0] && !ticket.conflict); }, function () { finish(false); });
      }
      if (!navigator.locks) return fallback();
      navigator.locks.request('lxps-play-' + uid, {mode:mode, ifAvailable:true}, function (lock) {
        if (!lock || held !== ticket) return finish(false);
        return new Promise(function (unlock) { ticket.unlock = unlock; finish(true); });
      }).catch(fallback);
    });
    return ticket.ready;
  }
  window.LXPlayTab = {enter:enter, release:release, pause:pause,
    owns:function (uid) { return !!(held && held.active && held.uid === uid); }};
  var suspended = false;
  window.addEventListener('pagehide', function () {
    suspended = !!held;
    release();
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && suspended) location.reload(); // 返回快取頁面必須重新確認登入權
  });
})();
