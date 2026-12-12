# -*- coding: utf-8 -*-
"""迷宮場景圖「前景遮擋片」產生器（老師 12-12：照荒島做法，遮擋物依輪廓去背，不要連草地一起蓋住主角）

用法：python tools/mz_scene_fg.py [場景代號…] [--preview 資料夾]
讀 muzha/index.html 的 SCNE 格子表與 muzha/img/sc_<id>.webp，輸出 muzha/img/sc_<id>_fg.webp（同尺寸、透明底）：
  只留「會蓋住角色的東西」的輪廓(竹葉、樹、石燈籠、石頭…)，草地、泥土路全部去掉。
  範圍：標 f 的格子、f 格正上方半格(東西凸出去的頂端)、牆(#)正上方那一條(牆上緣樹葉)。
做法：整張圖跑 GrabCut(牆與 f 格當「可能是東西」、可走的格當「可能是地面」、四周都可走的格中央當「一定是地面」)，再清掉碎點、邊緣羽化 1px。
新增場景圖或改了 f 格之後重跑一次，推送前記得跑 tools/check_asset_manifest.py --fix --ver。
"""
import re, sys, os, io
import numpy as np, cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CW, CH, T, BAND = 13, 11, 48, 22
TEX, SAT, GREY_L = 15.0, 105.0, 175.0   # 紋理門檻、灰度門檻(調整用)

def scenes():
    b = io.open(os.path.join(ROOT, 'muzha', 'index.html'), encoding='utf-8').read()
    i = b.find('const SCNE='); j = b.find('}];', i)
    out = {}
    for k, v in re.findall(r"\{id:'([a-z0-9_]+)'.*?m:\[(.*?)\]", b[i:j + 3], re.S):
        rows = re.findall(r'"([^"]+)"', v)
        if len(rows) == CH: out[k] = rows
    return out

def build(sid, rows, preview=None):
    p = os.path.join(ROOT, 'muzha', 'img', 'sc_%s.webp' % sid)
    rgb = np.array(Image.open(p).convert('RGB')); h, w = rgb.shape[:2]; kx, ky = w / CW, h / CH
    bgr = np.ascontiguousarray(rgb[:, :, ::-1])
    cell = lambda x, y: rows[y][x] if 0 <= x < CW and 0 <= y < CH else '#'
    wall = lambda x, y: cell(x, y) == '#'
    solid = lambda x, y: cell(x, y) in '#f'
    box = lambda x, y: (int(round(x * kx)), int(round(y * ky)), int(round((x + 1) * kx)), int(round((y + 1) * ky)))
    # 「像不像東西」的先驗：竹葉樹葉有很多深色葉縫(紋理密)，石頭石燈籠是灰的(彩度低)；草地、泥土路是平滑又有顏色的
    L = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)[:, :, 0].astype(np.float32)
    tex = cv2.GaussianBlur(np.abs(L - cv2.GaussianBlur(L, (0, 0), 3)), (0, 0), 5)
    sat = cv2.GaussianBlur(cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)[:, :, 1].astype(np.float32), (0, 0), 2)
    greyp = (sat < SAT) & (cv2.GaussianBlur(L, (0, 0), 2) < GREY_L)          # 灰而且不是亮白(瀑布水霧不算)
    P = ((tex > TEX) | greyp).astype(np.uint8); Pd = cv2.dilate(P, np.ones((9, 9), np.uint8))
    m = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    for y in range(CH):
        for x in range(CW):
            x0, y0, x1, y1 = box(x, y); c = cell(x, y); ix, iy = int(kx * .28), int(ky * .28); sub = m[y0:y1, x0:x1]
            if c == '#':
                sub[:] = cv2.GC_PR_FGD; m[y0 + iy:y1 - iy, x0 + ix:x1 - ix] = cv2.GC_FGD
                if all(wall(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)): sub[:] = cv2.GC_FGD
            elif c == 'f':
                sub[:] = cv2.GC_PR_BGD; sub[P[y0:y1, x0:x1] > 0] = cv2.GC_PR_FGD
            else:
                sub[:] = cv2.GC_BGD; sub[Pd[y0:y1, x0:x1] > 0] = cv2.GC_PR_BGD
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(bgr, m, None, bg, fg, 3, cv2.GC_INIT_WITH_MASK)
    F = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype(np.uint8)
    # 石頭、石燈籠：灰色的地方直接算東西(GrabCut 常把灰石頭當成泥土)
    grey = cv2.morphologyEx(greyp.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); F0 = F.copy(); F = F | grey
    F = cv2.morphologyEx(F, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    roi = np.zeros((h, w), np.uint8); seed = np.zeros((h, w), np.uint8); fade = np.ones((h, w), np.float32)
    bd = int(round(BAND * ky / T))
    for y in range(CH):
        for x in range(CW):
            x0, y0, x1, y1 = box(x, y); c = cell(x, y)
            if c == 'f':
                roi[y0:y1, x0:x1] = 1; seed[y0:y1, x0:x1] = 1
                if y > 0 and not solid(x, y - 1):                                           # 凸到上面那格的頂端(最上面淡出)
                    e = int(ky * .5); roi[y0 - e:y0, x0:x1] = 1; f = int(e * .3); F[y0 - e:y0, x0:x1] = F0[y0 - e:y0, x0:x1]   # 凸出去那段不套灰石頭規則(容易誤抓岸邊)
                    fade[y0 - e:y0 - e + f, x0:x1] = np.minimum(fade[y0 - e:y0 - e + f, x0:x1], (np.arange(f, dtype=np.float32) / f)[:, None])
            elif c != '#' and wall(x, y + 1):                                               # 牆上緣那一條(最上面淡出)
                roi[y1 - bd:y1, x0:x1] = 1; seed[y1 - 2:y1, x0:x1] = 1; f = int(bd * .4)
                fade[y1 - bd:y1 - bd + f, x0:x1] = np.minimum(fade[y1 - bd:y1 - bd + f, x0:x1], (np.arange(f, dtype=np.float32) / f)[:, None])
    A = F & roi
    n, lab, st, _ = cv2.connectedComponentsWithStats(A, 8)
    keep = np.zeros(n, bool)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= 60 and seed[lab == i].any(): keep[i] = True
    A = keep[lab].astype(np.uint8) * 255
    A = (cv2.GaussianBlur(A, (0, 0), 0.8) * fade).astype(np.uint8)
    out = np.dstack([rgb, A]); out[A == 0, :3] = 0
    Image.fromarray(out, 'RGBA').save(os.path.join(ROOT, 'muzha', 'img', 'sc_%s_fg.webp' % sid), quality=82, method=6)
    if preview:
        os.makedirs(preview, exist_ok=True)
        base = (rgb * .35).astype(np.uint8); base[:, :, 0] = np.minimum(255, base[:, :, 0] + 70); base[:, :, 2] = np.minimum(255, base[:, :, 2] + 70)
        a = (A / 255.0)[:, :, None]; pv = (rgb * a + base * (1 - a)).astype(np.uint8)
        Image.fromarray(pv).save(os.path.join(preview, 'fg_%s.jpg' % sid), quality=82)
    return int((A > 0).sum())

if __name__ == '__main__':
    args = sys.argv[1:]; pv = None
    if '--preview' in args: i = args.index('--preview'); pv = args[i + 1]; del args[i:i + 2]
    S = scenes()
    for k in (args or sorted(S)):
        print(k, build(k, S[k], pv))
