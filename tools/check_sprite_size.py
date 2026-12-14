# -*- coding: utf-8 -*-
# check_sprite_size.py：小人圖尺寸檢查（老師 12-14「我非常在意走路小人的尺寸問題」）
# 用法：python tools/check_sprite_size.py            → 全部英雄
#       python tools/check_sprite_size.py sword mjj   → 只看這幾位(迷宮代號)
#       --fix 圖換過後重算係數寫回表；--js 印出迷宮 game.html 要貼的 BODY_H 那一行
# 以老師核定的預定身高表 tools/sprite_height.json 為準(說明見 main)。新圖交件前必跑，有 ✗ 先修再交。
import io, json, os, re, sys
import numpy as np
from PIL import Image
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IMG = os.path.join(ROOT, 'muzha', 'img')
STD, TOL, TOL_ACT = 86.0, .05, .12
SMALL_OK = {'catbunny', 'nico', 'reaper', 'bunai'}   # 刻意比較小或懸空的：小鬼貓與兔、麻吉喵(圓球)、死神(離地)、布奶鳥獸(兩隻一組)
# 看過確認沒問題的個別動作(姿勢本來就比較矮或比較高，角色本體沒有縮放)
ACT_OK = {('xiaoli', 'run'), ('youyou', 'run'),   # 跑步壓低身體往前衝，面積和走路一樣
          ('mermaid', 'sit'),                      # 坐下時尾巴翹起來
          ('catbunny', 'chant'), ('bunai', 'win'), ('bunai', 'chant'), ('bunai', 'sit')}   # 12-14 已放大到和走路圖同面積，蹲低／閉眼姿勢外框仍略矮
def names():
    L = {}
    for f in ('mz_ready.js', 'mz_ready_test.js'):
        p = os.path.join(ROOT, 'muzha', f)
        if os.path.exists(p): L.update({k: n for n, k in re.findall(r"'([^']+)'\s*:\s*'([a-z0-9_]+)'", open(p, encoding='utf8').read())})
    return L
def cell_metrics(cell):
    al = np.asarray(cell)[..., 3] > 40; ys = np.where(al.any(1))[0]
    if not len(ys): return None
    top, bot = ys[0], ys[-1] + 1; xs = np.where(al[max(top, bot - 10):bot].any(0))[0]; cx = (xs[0] + xs[-1]) / 2
    by = np.where(al[:, max(0, int(cx - 9)):int(cx + 9)].any(1))[0]
    return bot - by[0], bot - top, bot
def sheet(path, rows=None):
    im = Image.open(path).convert('RGBA'); R = im.size[1] // 96; out = []
    for r in (rows if rows is not None else range(R)):
        for c in range(im.size[0] // 96):
            m = cell_metrics(im.crop((c * 96, r * 96, c * 96 + 96, r * 96 + 96)))
            if m: out.append(m)
    return np.median(np.array(out), axis=0) if out else None
def fmt(v): t = ('%.2f' % v).rstrip('0').rstrip('.'); return t[1:] if t.startswith('0.') else t
def main():
    # 以 tools/sprite_height.json（老師 12-14 核定的預定身高表）為準：
    #  1. 每位英雄都要在表裡；2. 走路圖本體高和表裡記的 body 差 >3% → 圖換過了，係數要重算(--fix 會重寫表)；
    #  3. 迷宮試玩版 game.html 的 BODY_H 要和表一致(--js 印出該行)；4. 各動作圖和自己的走路圖大小要一致。
    L = names(); args = [a for a in sys.argv[1:] if not a.startswith('--')]; keys = args or sorted(L); bad = 0
    tp = os.path.join(ROOT, 'tools', 'sprite_height.json'); TB = json.load(open(tp, encoding='utf8')); H = TB['heroes']
    gp = os.path.join(ROOT, 'muzha-test', 'game.html'); m = re.search(r'const BODY_H=\{([^}]*)\}', open(gp, encoding='utf8').read())
    live = {k: float(v) for k, v in re.findall(r'([a-z0-9_]+):([0-9.]+)', m.group(1))} if m else {}
    for k in keys:
        wp = os.path.join(IMG, 'h_%s_walk.webp' % k); msg = []
        if not os.path.exists(wp): print('✗ %-10s 沒有走路圖' % k); bad += 1; continue
        core, bbox, foot = sheet(wp, rows=[0]); wall = sheet(wp)[1]; body = max(core, min(bbox, core * 1.06))
        if k not in H: msg.append('不在預定身高表 tools/sprite_height.json 裡（新英雄要先請老師定身高級別）')
        else:
            h = H[k]
            if abs(body / h['body'] - 1) > .03:
                if '--fix' in sys.argv: h['body'] = round(float(body), 1); h['coef'] = round(h['pct'] * STD / 100 / body, 2)
                else: msg.append('走路本體 %.0f 點，表裡記 %.0f（圖換過了，跑 --fix 重算係數）' % (body, h['body']))
            if abs(live.get(k, 1) - h['coef']) > .011: msg.append('遊戲裡係數 %.2f，表是 %.2f（跑 --js 更新 BODY_H）' % (live.get(k, 1), h['coef']))
        for a in ('run', 'jump', 'atk', 'hit', 'win', 'roll', 'chant', 'sit'):
            p = os.path.join(IMG, 'h_%s_%s.webp' % (k, a))
            if not os.path.exists(p): continue
            hh = sheet(p)[1]; lim = {'roll': .42, 'hit': .3, 'jump': .3, 'atk': .26}.get(a, TOL_ACT)
            if (k, a) in ACT_OK: continue
            if abs(hh / wall - 1) > lim: msg.append('%s 外框高 %.0f 對走路 %.0f(%+.0f%%)' % (a, hh, wall, (hh / wall - 1) * 100))
        if msg: bad += 1; print('✗ %-10s %s：%s' % (k, L.get(k, ''), '；'.join(msg)))
    if '--fix' in sys.argv: json.dump(TB, open(tp, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print('已重寫 tools/sprite_height.json')
    if '--js' in sys.argv: print('const BODY_H={' + ','.join('%s:%s' % (k, fmt(v['coef'])) for k, v in sorted(H.items()) if abs(v['coef'] - 1) >= .005) + '};')
    print('共 %d 位，%d 位要看' % (len(keys), bad))
    return 1 if bad else 0
if __name__ == '__main__': sys.exit(main())
