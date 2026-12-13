// 推送後自我檢查(版本關卡用):確認線上版本檔可讀、格式正確、版本等於剛推的版。
//   用法:node tools/check_live_version.mjs            (對 GitHub Pages 正式站)
//         node tools/check_live_version.mjs http://127.0.0.1:8080   (對測試站)
//   任何一項不對 ⇒ 結束碼 1。線上版本檔壞掉時,學生端會看到代碼 C(版本檢查沒有通過)而全校被擋,所以推完一定要跑。
//   GitHub Pages 更新要 1～3 分鐘:剛推完看到「線上比較舊」先等一下再跑(--wait 會每 20 秒重試,最多 5 分鐘)。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const WAIT = args.includes('--wait');
const BASE = (args.find(a => /^https?:/.test(a)) || 'https://clarebox123jp-art.github.io/LXPSGAME').replace(/\/$/, '');

function localMain(){
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const i = html.indexOf('window._LXPS_FILE_VERSIONS = {');
  if(i < 0) throw new Error('index.html 找不到 _LXPS_FILE_VERSIONS');
  const j = html.indexOf('};', i);
  return new Function('return ' + html.slice(html.indexOf('{', i), j + 1))();
}
function localMg(){
  const t = fs.readFileSync(path.join(ROOT, 'minigame', 'minigame_index.html'), 'utf8');
  const m = t.match(/MG_VER\s*=\s*['"](v[\d.]+)['"]/);
  const s = fs.readFileSync(path.join(ROOT, 'minigame', 'minigame_sw.js'), 'utf8').match(/MINI_VERSION\s*=\s*['"](v[\d.]+)['"]/);
  return { page: m && m[1], sw: s && s[1] };
}
async function get(u){
  const r = await fetch(u + '?_chk=' + Date.now(), { cache: 'no-store' });
  if(!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}
async function once(){
  const bad = [], ok = [];
  const loc = localMain(), mg = localMg();
  // 主遊戲
  try{
    const j = JSON.parse(await get(BASE + '/version.json'));
    const t = (j && j.files && typeof j.files === 'object') ? j.files : j;
    const keysL = Object.keys(loc).sort(), keysS = Object.keys(t).filter(k => k.charAt(0) !== '_').sort();
    if(typeof t['index.html'] !== 'string' || !/^v\d+\.\d+\.\d+$/.test(t['index.html'])) bad.push('version.json 沒有正確的 index.html 版號');
    const miss = keysL.filter(k => !(k in t)), extra = keysS.filter(k => !(k in loc)), diff = keysL.filter(k => (k in t) && t[k] !== loc[k]);
    if(miss.length) bad.push('version.json 少了:' + miss.join(', '));
    if(extra.length) bad.push('version.json 多了:' + extra.join(', '));
    if(diff.length) bad.push('版號不一致(本機→線上):' + diff.map(k => k + ' ' + loc[k] + '→' + t[k]).join(', '));
    if(!miss.length && !extra.length && !diff.length) ok.push('主遊戲 version.json 可讀、' + keysL.length + ' 個檔版號全部一致(index.html ' + loc['index.html'] + ')');
  }catch(e){ bad.push('version.json 讀不到或不是 JSON:' + e.message); }
  // 小遊戲
  try{
    const j = JSON.parse(await get(BASE + '/minigame/minigame_ver.json'));
    if(!j || typeof j.v !== 'string') bad.push('minigame_ver.json 格式不對(應為 {"v":"v1.x.y"})');
    else if(j.v !== mg.page || mg.page !== mg.sw) bad.push('小遊戲版號不一致:頁面 MG_VER ' + mg.page + '、SW MINI_VERSION ' + mg.sw + '、線上 minigame_ver.json ' + j.v);
    else ok.push('小遊戲 minigame_ver.json 可讀、版號一致(' + j.v + ')');
  }catch(e){ bad.push('minigame_ver.json 讀不到或不是 JSON:' + e.message); }
  // 共用檔與迷宮頁
  for(const f of ['lxps_vergate.js', 'muzha/index.html', 'muzha-test/game.html', 'muzha-test/index.html']){
    try{
      const live = await get(BASE + '/' + f), mine = fs.readFileSync(path.join(ROOT, f), 'utf8');
      if(live.replace(/\r/g, '') !== mine.replace(/\r/g, '')) bad.push(f + ' 線上內容和本機不同(可能還沒部署完)');
      else ok.push(f + ' 線上內容和本機相同');
    }catch(e){ bad.push(f + ' 讀不到:' + e.message); }
  }
  return { ok, bad };
}
let r = await once();
for(let i = 0; WAIT && r.bad.length && i < 15; i++){ console.log('還有 ' + r.bad.length + ' 項不對,20 秒後再查(' + (i + 1) + '/15)…'); await new Promise(z => setTimeout(z, 20000)); r = await once(); }
r.ok.forEach(x => console.log('✅ ' + x));
r.bad.forEach(x => console.log('❌ ' + x));
console.log(r.bad.length ? '\n有 ' + r.bad.length + ' 項不對:學生可能看到代碼 C 或更新後仍舊版(E),請先處理。' : '\n全部正確。');
process.exit(r.bad.length ? 1 : 0);
