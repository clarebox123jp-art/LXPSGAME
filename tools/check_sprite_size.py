# -*- coding: utf-8 -*-
# check_sprite_size.py：小人圖尺寸檢查（老師 12-14「我非常在意走路小人的尺寸問題」）
# 用法：python tools/check_sprite_size.py            → 全部英雄
#       python tools/check_sprite_size.py sword mjj   → 只看這幾位(迷宮代號)
# 檢查兩件事：
#  1. 走路圖正面列「腳底到頭頂」(取腳正上方中央帶，不算兩側的翅膀／武器)和標準 86 點差超過 5% 的列出來。
#  2. 同一位英雄的 跑/跳/攻擊/受傷/勝利/翻滾/詠唱/坐下，各格外框高的中位數和自己的走路圖差超過 12% 的列出來。
# 遊戲裡一律照原圖大小畫(迷宮 hScale 只留 BODY_S 例外)，所以圖本身要對。新圖交件前必跑，有 ✗ 先修再交。
import io, json, os, re, sys
import numpy as np
from PIL import Image
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IMG = os.path.join(ROOT, 'muzha', 'img')
STD, TOL, TOL_ACT = 86.0, .05, .12
SMALL_OK = {'catbunny', 'nico', 'reaper', 'bunai'}   # 刻意比較小或懸空的：小鬼貓與兔、麻吉喵(圓球)、死神(離地)、布奶鳥獸(兩隻一組)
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
def main():
    L = names(); keys = sys.argv[1:] or sorted(L); bad = 0; res = {}
    for k in keys:
        wp = os.path.join(IMG, 'h_%s_walk.webp' % k)
        if not os.path.exists(wp): print('✗ %-10s 沒有走路圖' % k); bad += 1; continue
        core, bbox, foot = sheet(wp, rows=[0]); wall = sheet(wp)[1]; body = max(core, min(bbox, core * 1.06)); dev = body / STD - 1; msg = []
        if abs(dev) > TOL and k not in SMALL_OK: msg.append('走路本體 %.0f 點(標準 %d，%+.0f%%)' % (body, STD, dev * 100))
        acts = {}
        for a in ('run', 'jump', 'atk', 'hit', 'win', 'roll', 'chant', 'sit'):
            p = os.path.join(IMG, 'h_%s_%s.webp' % (k, a))
            if not os.path.exists(p): continue
            h = sheet(p)[1]; acts[a] = float(h); lim = {'roll': .42, 'hit': .3, 'jump': .3, 'atk': .26}.get(a, TOL_ACT)   # 翻滾縮成球、倒地、跳起本來就會變矮或變高
            if abs(h / wall - 1) > lim: msg.append('%s 外框高 %.0f 對走路 %.0f(%+.0f%%)' % (a, h, wall, (h / wall - 1) * 100))
        res[k] = dict(name=L.get(k, ''), body=float(body), foot=float(foot), acts=acts)
        if msg: bad += 1; print('✗ %-10s %s：%s' % (k, L.get(k, ''), '；'.join(msg)))
    print('共 %d 位，%d 位要看' % (len(keys), bad))
    if '--json' in os.environ.get('SPRITE_SIZE_OUT', ''): json.dump(res, open('sprite_size.json', 'w', encoding='utf8'), ensure_ascii=False)
    return 1 if bad else 0
if __name__ == '__main__': sys.exit(main())
