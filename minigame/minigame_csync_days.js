'use strict';
/* ★ 夜間監督 sup/art-20261208:創藝工坊/美術設計師「每日備份」GM 工具(只給老師台用;學生端不會呼叫)
   list(s, base, cb)         ⇒ cb([{slot,key,at,n,idx,del,extra}...] 新到舊, 錯誤碼)
   restore(s, base, slot, tField, cb) ⇒ 先把目前 _sync.json 另存 _prerestore_<時間>.json(還原前備份),
       再把「備份那天有、現在目錄沒有(被刪或不見)」的作品找回:作品本體 {id}.json 還在雲端的,把作品時間 tField 改成現在重新上傳,
       目錄 idx[id] = 現在、拿掉 del[id] ⇒ 學生下次同步(最多 3 分鐘或重新打開)就會下載回平板。不刪任何東西、不動現在還在的作品。
       cb({back, ok:[id], miss:[id]}, 錯誤碼)。 */
window.MG_CSYNC_DAYS = (function(){
  function fj(ref){ return ref.getDownloadURL().then(function(u){ return fetch(u, { cache: 'no-store' }); }).then(function(r){ if(!r.ok) throw { code: 'http-' + r.status }; return r.json(); }); }
  function code(e){ return String((e && (e.code || e.message)) || e || ''); }
  function list(s, base, cb){ var out = [], left = 7, i;
    for(i = 0; i < 7; i++){ (function(sl){ fj(s.ref(base + '/' + sl + '.json')).then(function(d){ if(d && d.slot) out.push(d); }, function(){}).then(function(){ if(--left === 0){ out.sort(function(a, b){ return (b.at || 0) - (a.at || 0); }); cb(out, null); } }); })('_day' + i); } }
  function restore(s, base, slot, tField, cb){
    var t = Date.now(), cur = null, snap = null;
    fj(s.ref(base + '/' + slot + '.json')).then(function(d){ snap = d; return fj(s.ref(base + '/_sync.json')).then(function(m){ cur = m; }, function(e){ if(/not-found/.test(code(e))) cur = null; else throw e; }); })
    .then(function(){
      if(!snap || !snap.cat || !snap.cat.idx) throw { code: 'bad-snapshot' };
      var m = { v: 1, uid: (cur && cur.uid) || snap.uid, idx: (cur && cur.idx) || {}, del: (cur && cur.del) || {}, set: cur ? cur.set : (snap.cat.set || null), setAt: cur ? (+cur.setAt || 0) : (+snap.cat.setAt || 0) };
      var back = '_prerestore_' + t + '.json';
      return s.ref(base + '/' + back).putString(JSON.stringify(cur || {}), 'raw', { contentType: 'application/json' }).then(function(){
        var ids = [], k, okL = [], miss = [];
        for(k in snap.cat.idx){ if(snap.cat.idx.hasOwnProperty(k) && !m.idx.hasOwnProperty(k)) ids.push(k); }
        var i = 0;
        function nx(){
          if(i >= ids.length){
            if(!okL.length){ cb({ back: back, ok: okL, miss: miss }, null); return; }
            return s.ref(base + '/_sync.json').putString(JSON.stringify(m), 'raw', { contentType: 'application/json' }).then(function(){ cb({ back: back, ok: okL, miss: miss }, null); }, function(e){ cb(null, code(e)); });
          }
          var id = ids[i++], ref = s.ref(base + '/' + id + '.json');
          fj(ref).then(function(rec){ if(!rec || rec.id !== id) throw { code: 'bad-rec' }; rec[tField] = t;
              return ref.putString(JSON.stringify(rec), 'raw', { contentType: 'application/json' }); })
            .then(function(){ m.idx[id] = t; delete m.del[id]; okL.push(id); }, function(){ miss.push(id); }).then(nx);
        }
        nx();
      });
    })['catch'](function(e){ cb(null, code(e)); });
  }
  return { list: list, restore: restore };
})();
