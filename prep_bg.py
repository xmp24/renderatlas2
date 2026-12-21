#!/usr/bin/env python3
# bg/<name>.webp (Flow) or flow/HD_<name>.webp (ChatGPT HD) -> engine/public/bg/<name>.jpg 1920x1080 (+ _nb no-blue version for b_*)
import cv2, glob, os, numpy as np
src = '/home/claude/colors/bg'; hd = '/home/claude/colors/flow'; out = '/home/claude/colors/engine/public/bg'
os.makedirs(out, exist_ok=True)
def fit(im):
    h, w = im.shape[:2]; s = max(1920 / w, 1080 / h)
    im = cv2.resize(im, (round(w * s), round(h * s)), interpolation=cv2.INTER_LANCZOS4)
    h, w = im.shape[:2]; y, x = (h - 1080) // 2, (w - 1920) // 2
    im = im[y:y + 1080, x:x + 1920]
    bl = cv2.GaussianBlur(im, (0, 0), 1.2)
    return cv2.addWeighted(im, 1.35, bl, -0.35, 0)
def noblue(im):
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    h, sat, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = ((h >= 78) & (h <= 135)).astype(np.float32) * np.clip((sat - 45) / 50, 0, 1)
    m = cv2.GaussianBlur(m, (0, 0), 3)[..., None]
    grey = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    pale = grey + (255 - grey) * 0.4 * (grey / 255)        # brighter blues -> pale, dark blues stay dark grey
    pale = np.repeat(pale[..., None], 3, 2)
    return np.clip(im * (1 - m) + pale * m, 0, 255).astype(np.uint8)
for f in sorted(glob.glob(src + '/*.webp')):
    n = os.path.basename(f)[:-5]
    h = f'{hd}/HD_{n}.webp'
    use = h if os.path.exists(h) else f
    o = f'{out}/{n}.jpg'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(use) and not os.environ.get('FORCE_NB'): continue
    im = fit(cv2.imread(use))
    cv2.imwrite(o, im, [cv2.IMWRITE_JPEG_QUALITY, 92])
    if n.startswith('b_'): cv2.imwrite(f'{out}/{n}_nb.jpg', noblue(im), [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(n, 'HD' if use == h else 'flow')
