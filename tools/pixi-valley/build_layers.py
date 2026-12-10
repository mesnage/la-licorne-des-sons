#!/usr/bin/env python3
"""Cut the prehistoric panorama into the depth planes and plants of pixi-valley.html.

    python3 tools/pixi-valley/build_layers.py            # writes assets/pixi-valley/*.webp
    python3 tools/pixi-valley/build_layers.py --keep     # also keeps the intermediate plates in the work folder

One painting goes in (assets/pixi-worlds/prehistoric-panorama.webp); out come
  sky / far / mesa / grove   four full-canvas planes (the last three with alpha) that slide at their own speeds,
  treefern-full, cycad-full, horsetails, bush-left-full, bush-right-full   the near plants, cut out and completed,
  grass                      a seamless top-down tile of the clearing.

How: a monocular depth map (Depth Anything V2) orders every pixel; thresholds measured on this painting
split it into sky, volcano, mesas, grove and near plants; LaMa repaints what each plane hides behind the
planes in front of it, and the depth of that repainted plate tells where the hidden part of the plane ends.

Needs (once): pip install numpy opencv-python pillow onnxruntime torch
Models (≈ 600 MB, downloaded to the work folder on first run, never committed):
  depth_anything_v2_vitb.onnx  https://github.com/fabio-sim/Depth-Anything-ONNX/releases/tag/v2.0.0
  big-lama.pt                  https://github.com/Sanster/models/releases/tag/add_big_lama
The thresholds below belong to this painting: another panorama needs its own.
"""
import argparse, os, sys, urllib.request
from pathlib import Path
import numpy as np, cv2
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'assets/pixi-worlds/prehistoric-panorama.webp'
OUT = ROOT / 'assets/pixi-valley'
MODELS = {
    'depth.onnx': 'https://github.com/fabio-sim/Depth-Anything-ONNX/releases/download/v2.0.0/depth_anything_v2_vitb.onnx',
    'big-lama.pt': 'https://github.com/Sanster/models/releases/download/add_big_lama/big-lama.pt',
}
GT = 438            # canvas row where the clearing begins
NEAR, GROVE = .27, .165   # normalised depth of the near plants and of the cycad grove


def fetch(work):
    for name, url in MODELS.items():
        if not (work / name).exists():
            print('downloading', name, flush=True)
            urllib.request.urlretrieve(url, work / name)


class Depth:
    """Depth Anything V2 on a 3:1 canvas: one squeezed global pass keeps the planes consistent,
    seven square tiles aligned to it bring back the fine silhouettes."""
    def __init__(self, path):
        import onnxruntime as ort
        self.session = ort.InferenceSession(str(path), providers=['CPUExecutionProvider'])
        self.name = self.session.get_inputs()[0].name

    def run(self, patch):
        x = cv2.resize(patch, (518, 518), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
        d = self.session.run(None, {self.name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()
        return cv2.resize(d, (patch.shape[1], patch.shape[0]), interpolation=cv2.INTER_CUBIC)

    def __call__(self, rgb):
        H, W = rgb.shape[:2]
        coarse = self.run(rgb)
        acc = np.zeros((H, W)); weight = np.zeros((H, W))
        for x0 in np.linspace(0, W - H, 7).astype(int):
            tile = self.run(rgb[:, x0:x0 + H]); ref = coarse[:, x0:x0 + H]
            a, b = np.linalg.lstsq(np.stack([tile.ravel(), np.ones(tile.size)], 1), ref.ravel(), rcond=None)[0]
            win = np.hanning(H + 2)[1:-1][None] + 1e-3
            acc[:, x0:x0 + H] += (a * tile + b) * win; weight[:, x0:x0 + H] += win
        return acc / weight, coarse


def unit(d):
    return (d - d.min()) / (d.max() - d.min())


def bottom_connected(mask):
    n, lab = cv2.connectedComponents(mask.astype(np.uint8))
    keep = np.unique(lab[GT + 5]); keep = keep[keep > 0]
    return np.isin(lab, keep)


def pullpush(img, known):
    """Smooth continuation of the known pixels into the unknown ones."""
    w = known.astype(np.float32); c = img.astype(np.float32) * w[..., None]; pyr = [(c, w)]
    while min(pyr[-1][0].shape[:2]) > 2:
        c0, w0 = pyr[-1]; size = (max(1, c0.shape[1] // 2), max(1, c0.shape[0] // 2))
        pyr.append((cv2.resize(c0, size, interpolation=cv2.INTER_AREA), cv2.resize(w0, size, interpolation=cv2.INTER_AREA)))
    c, w = pyr[-1]; out = c / np.maximum(w[..., None], 1e-6)
    for c0, w0 in reversed(pyr[:-1]):
        up = cv2.GaussianBlur(cv2.resize(out, (c0.shape[1], c0.shape[0])), (0, 0), 1.2)
        a = np.clip(w0 * 4, 0, 1)[..., None]
        out = c0 / np.maximum(w0[..., None], 1e-6) * a + up * (1 - a)
    return out


def soft(mask, r=1.1):
    return np.clip(cv2.GaussianBlur(mask.astype(np.float32), (0, 0), r) * 1.5 - .25, 0, 1)


def save(name, rgb, alpha=None, quality=84):
    OUT.mkdir(parents=True, exist_ok=True)
    if alpha is None:
        Image.fromarray(rgb).save(OUT / f'{name}.webp', quality=quality, method=6)
    else:
        rgba = np.dstack([rgb, np.clip(alpha * 255, 0, 255).astype(np.uint8)])
        Image.fromarray(rgba).save(OUT / f'{name}.webp', quality=quality, method=6, alpha_quality=90)
    print(f'{name}.webp', os.path.getsize(OUT / f'{name}.webp') // 1024, 'KB', rgb.shape[1], 'x', rgb.shape[0], flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--work', default=str(ROOT / 'tools/pixi-valley/work'), help='folder for the models and intermediate plates')
    parser.add_argument('--keep', action='store_true', help='keep the intermediate plates')
    args = parser.parse_args()
    work = Path(args.work); work.mkdir(parents=True, exist_ok=True)
    fetch(work)
    import torch
    torch.set_num_threads(max(1, os.cpu_count() or 1))
    im = np.array(Image.open(SOURCE).convert('RGB'))
    H, W = im.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]; xs = np.arange(W)
    depth = Depth(work / 'depth.onnx')
    fine, coarse = depth(im)
    d = unit(fine)
    g = (unit(coarse) * 255).astype(np.uint8)        # the global pass: flat in the sky, used to tell far from near land

    # ---- 1. order the painting: sky 0, volcano and lake 1, mesas 2, grove and clearing 3, near plants 4 ----
    ramp = np.maximum.accumulate(np.median(d[:, 850:1250], axis=1))        # depth of the open lawn, row by row
    near = np.zeros((H, W), bool)
    near[:GT] = d[:GT] > NEAR
    near[GT:] = (d[GT:] - ramp[GT:, None]) > .05                           # whatever stands above the lawn
    near = cv2.morphologyEx(near.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool)
    sky = (g <= 32) & ~near; sky[330:] = False
    base = np.full(W, np.nan)
    for x in range(W):
        v = d[:, x][sky[:, x]]
        if v.size > 25: base[x] = np.median(v)
    ok = ~np.isnan(base); base = np.interp(xs, xs[ok], base[ok])
    base = cv2.GaussianBlur(base[None].astype(np.float32), (0, 0), 12)[0]
    land_test = lambda depth_map: bottom_connected((depth_map - base[None] > .0065) | (yy >= GT))
    land = land_test(d) & ~near; land[GT:] = True
    gf = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.5)
    mesa_line = np.full(W, np.nan)                                          # local depth that separates mesas from the volcano
    for x in range(W):
        a, b = max(0, x - 50), min(W, x + 50)
        sel = land[:GT, a:b] & (gf[:GT, a:b] > 32.5) & (gf[:GT, a:b] < 44)
        if sel.sum() > 400 and gf[:GT, a:b][sel].std() > 1:
            mesa_line[x] = np.polyval(np.polyfit(gf[:GT, a:b][sel], d[:GT, a:b][sel], 1), 36.6)
    ok = ~np.isnan(mesa_line); mesa_line = np.interp(xs, xs[ok], mesa_line[ok])
    mesa_line = cv2.GaussianBlur(mesa_line[None].astype(np.float32), (0, 0), 30)[0]
    mesa_test = lambda depth_map: bottom_connected(cv2.morphologyEx(((depth_map > mesa_line[None]) | (yy >= GT)).astype(np.uint8),
                                                                    cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)).astype(bool))
    grove_test = lambda depth_map: (depth_map > GROVE) | (yy >= 440)
    label = np.zeros((H, W), np.uint8)
    label[land] = 1; label[mesa_test(d) & land] = 2; label[(d > GROVE) & land] = 3; label[near] = 4
    plants = label == 4
    for x0, y0, x1, y1 in [(120, 60, 222, 440), (1780, 160, 1900, 345), (1985, 0, 2010, 440)]:
        label[y0:y1, x0:x1] = 4                                             # thin stalks the depth map only half sees

    # ---- 2. repaint what each plane hides, and find where the hidden part of the plane ends ----
    lama = torch.jit.load(str(work / 'big-lama.pt'), map_location='cpu').eval()
    def inpaint(hole):
        ph, pw = (8 - H % 8) % 8, (8 - W % 8) % 8
        a = np.pad(im, ((0, ph), (0, pw), (0, 0)), mode='reflect').astype(np.float32) / 255
        m = np.pad(hole.astype(np.float32), ((0, ph), (0, pw)), mode='reflect')
        with torch.no_grad():
            r = lama(torch.from_numpy(a.transpose(2, 0, 1))[None], torch.from_numpy(m)[None, None])
        r = r[0].permute(1, 2, 0).numpy()[:H, :W]
        r = np.clip(r * 255 if r.max() <= 1.5 else r, 0, 255)
        feather = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 1.5)[..., None]
        return (im * (1 - feather) + r * feather).astype(np.uint8)
    k5 = np.ones((5, 5), np.uint8)
    tests = {'far': land_test, 'mesa': mesa_test, 'grove': grove_test}
    plates = {}
    for i, name in enumerate(['sky', 'far', 'mesa', 'grove']):
        print('plate', name, flush=True)
        plate = inpaint(cv2.dilate((label > i).astype(np.uint8), k5, iterations=2).astype(bool))
        if args.keep: Image.fromarray(plate).save(work / f'plate-{name}.png')
        if not i:
            plates[name] = (plate, None); continue
        known = cv2.erode((label <= i).astype(np.uint8), k5).astype(bool)
        raw, _ = depth(plate)                                               # same scale as the painting's own depth
        a, b = np.linalg.lstsq(np.stack([raw[known], np.ones(known.sum())], 1), d[known], rcond=None)[0]
        mask = np.where(label > i, tests[name](a * raw + b), label >= i)
        alpha = soft(mask)
        alpha = alpha * cv2.GaussianBlur(bottom_connected(alpha > .3).astype(np.float32), (0, 0), 1)
        col = plate.astype(np.float32)
        if name == 'far':                                                   # haze, not invented forest, behind the mesas
            hidden = cv2.GaussianBlur((label > 1).astype(np.float32), (0, 0), 6)[..., None]
            col = col * (1 - .72 * hidden) + pullpush(col, label == 1) * .72 * hidden
        solid = alpha > .6                                                  # bleed colour outwards: soft edges never show the old background
        col = np.where(solid[..., None], col, pullpush(col, solid))
        plates[name] = (np.clip(col, 0, 255).astype(np.uint8), alpha)
    save('sky', plates['sky'][0], quality=86)
    for name in ['far', 'mesa', 'grove']: save(name, *plates[name])

    # ---- 3. near plants: cut out, completed by mirroring about their own axis ----
    plants = cv2.morphologyEx(plants.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool)
    plants &= ~((yy > 430) & (yy < 446) & (((xx > 300) & (xx < 560)) | ((xx > 1540) & (xx < 1725))))
    def cut(name, rule, fade=None, mirror=None, lower=None):
        m = plants & rule
        n, lab, stats, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
        for k in range(1, n):
            if stats[k, cv2.CC_STAT_AREA] < 160: m[lab == k] = False
        a = soft(m, .9)
        if fade: a *= np.clip((fade[1] - yy) / (fade[1] - fade[0]), 0, 1)
        if lower:                    # stalks that belong to another cut-out: let them sink into the leaves
            x0_, x1_, y0_, y1_ = lower
            span = np.clip(np.minimum(xx - x0_, x1_ - xx) / 10, 0, 1)
            a *= 1 - span * (1 - np.clip((yy - y0_) / (y1_ - y0_), 0, 1))
        col = np.where((a > .9)[..., None], im, pullpush(im, m & (a > .9)))
        ys, xs_ = np.nonzero(a > .02)
        x0, x1, y0, y1 = xs_.min(), xs_.max() + 1, ys.min(), ys.max() + 1
        col, a = col[y0:y1, x0:x1], a[y0:y1, x0:x1]
        side, axis = mirror
        if side == 'keep-left':      # keep what lies left of the axis, mirror it to the right
            k = (axis if axis is not None else x1) - x0
            col, a = np.hstack([col[:, :k], col[:, :k][:, ::-1]]), np.hstack([a[:, :k], a[:, :k][:, ::-1]])
        elif side == 'keep-right':   # keep what lies right of the axis, mirror it to the left
            k = (axis if axis is not None else x0) - x0
            col, a = np.hstack([col[:, k:][:, ::-1], col[:, k:]]), np.hstack([a[:, k:][:, ::-1], a[:, k:]])
        if name == 'cycad-full':     # the crown was cropped by the canvas: round it off like a fan
            hh, ww = a.shape; X = (np.arange(ww) - ww / 2) / (ww / 2)
            dome = 4 + 34 * np.abs(np.sin(X * np.pi * 2.2)) * (np.abs(X) < .45) + 60 * np.clip(np.abs(X) - .30, 0, 1)
            a = a * np.clip((np.arange(hh)[:, None] - dome[None, :]) / 12, 0, 1)
        save(name, np.clip(col, 0, 255).astype(np.uint8), a, quality=82)
    cut('treefern-full', (xx < 648) & (yy < 352), fade=(334, 352), mirror=('keep-right', 46))
    cut('bush-left-full', (xx < 548) & (yy >= 322), fade=(650, 670), mirror=('keep-right', None), lower=(-40, 212, 362, 428))
    cut('cycad-full', (xx > 1600) & (xx < 1926) & (yy < 380) & ~((xx < 1853) & (yy > 252)), fade=(362, 380), mirror=('keep-left', 1926))
    cut('horsetails', (xx > 1776) & (xx < 1858) & (yy > 238) & (yy < 446), fade=(418, 446), mirror=(None, None))
    cut('bush-right-full', (xx > 1596) & (yy >= 372), fade=(650, 670), mirror=('keep-left', None), lower=(1770, 1862, 404, 446))

    # ---- 4. grass: the painted clearing, stretched to a top-down tile and made seamless ----
    lawn = cv2.resize(plates['grove'][0][468:652, 520:1500].astype(np.float32), (512, 512), interpolation=cv2.INTER_CUBIC)
    low = cv2.GaussianBlur(lawn, (0, 0), 60); lawn = lawn / np.maximum(low, 1) * low.mean(axis=(0, 1))
    u = np.abs(np.linspace(-1, 1, 512))
    wgt = np.clip((1.25 - np.maximum(u[None, :], u[:, None]) * 1.25) * 2.2, 0, 1)[..., None]
    save('grass', np.clip(lawn * wgt + np.roll(lawn, (256, 256), axis=(0, 1)) * (1 - wgt), 0, 255).astype(np.uint8), quality=86)


if __name__ == '__main__':
    sys.exit(main())
