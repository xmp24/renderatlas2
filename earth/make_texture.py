#!/usr/bin/env python3
# Equirectangular "flag world" texture: every country filled with its flag, cartoon ocean, dark borders.
import json, io, os, numpy as np, cv2, cairosvg
W, H = 4096, 2048
FL = '/home/claude/colors/engine/node_modules/flag-icons/flags/4x3'
gj = json.load(open('/home/claude/colors/earth/countries.geojson'))
EXTRA = {'Kosovo': 'xk', 'Somaliland': 'so', 'N. Cyprus': 'cy'}
def px(lon, lat): return ((lon + 180) / 360 * W, (90 - lat) / 180 * H)
# ocean: soft cartoon blue with subtle gradient + light wave texture
yy, xx = np.mgrid[0:H, 0:W]
ocean = np.zeros((H, W, 3), np.float32)
ocean[..., 0] = 205; ocean[..., 1] = 150; ocean[..., 2] = 62   # BGR  (~ #3e96cd)
lat = 90 - yy / H * 180
ocean[..., 0] += -12 * (np.abs(lat) / 90); ocean[..., 1] += -10 * (np.abs(lat) / 90)
ocean += (np.sin(xx / 37.0 + np.sin(yy / 23.0) * 2) * 3)[..., None]
tex = np.clip(ocean, 0, 255).astype(np.uint8)
cache = {}
def flag(code, w, h):
    key = (code, w, h)
    p = f'{FL}/{code}.svg'
    if not os.path.exists(p): return None
    png = cairosvg.svg2png(url=p, output_width=max(8, w), output_height=max(6, h))
    im = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 4: im = im[..., :3]
    return im
borders = np.zeros((H, W), np.uint8)
def ring_px(ring):
    p = np.array([px(lo, la) for lo, la in ring], np.float64)
    if p[:, 0].max() - p[:, 0].min() > W / 2:   # crosses the antimeridian -> unwrap
        p[:, 0] = np.where(p[:, 0] < W / 2, p[:, 0] + W, p[:, 0])
    return p
def area(p): return abs(np.sum(p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1])) / 2
for f in gj['features']:
    code = (f['properties'].get('iso2') or EXTRA.get(f['properties'].get('name'), '')).lower()
    g = f['geometry']
    if not g: continue
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    prs = [[ring_px(r) for r in poly] for poly in polys]
    mask = np.zeros((H, W), np.uint8)
    for rings in prs:
        for sh in (0, -W):
            cv2.fillPoly(mask, [np.round((r + [sh, 0]) * 4).astype(np.int32) for r in rings], 255, lineType=cv2.LINE_AA, shift=2)
    ys, xs = np.nonzero(mask)
    if len(xs) == 0: continue
    main = max(prs, key=lambda rings: area(rings[0]))[0]
    bx0, by0 = main.min(0); bx1, by1 = main.max(0)
    bw, bh = max(4, int(bx1 - bx0)), max(3, int(by1 - by0))
    if code == 'aq':
        fimg = np.full((bh, bw, 3), (250, 248, 244), np.uint8)
    else:
        fimg = flag(code, max(4, int(bh * 4 / 3)), bh) if code else None
        if fimg is None: fimg = np.full((bh, bw, 3), (120, 200, 230), np.uint8)
        else:
            fh_, fw_ = fimg.shape[:2]
            if bw / bh > 2.4:   # very wide country: flag at full height, tiled sideways
                fimg = cv2.resize(fimg, (int(np.ceil(bh * fw_ / fh_)), bh), interpolation=cv2.INTER_AREA)
                reps = int(np.ceil(bw / fimg.shape[1])) + 1
                fimg = np.concatenate([fimg] * reps, 1)[:, :bw]
            else:
                s_ = max(bw / fw_, bh / fh_); fimg = cv2.resize(fimg, (max(bw, int(np.ceil(fw_ * s_))), max(bh, int(np.ceil(fh_ * s_)))), interpolation=cv2.INTER_AREA)
                oy, ox = max(0, (fimg.shape[0] - bh) // 2), max(0, (fimg.shape[1] - bw) // 2)
                fimg = fimg[oy:oy + bh, ox:ox + bw]
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1].astype(np.float32)
    mx = ((gx - bx0) % W).astype(np.float32); my = (gy - by0).astype(np.float32)
    fill = cv2.remap(fimg, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    m = (mask[y0:y1 + 1, x0:x1 + 1].astype(np.float32) / 255)[..., None]
    reg = tex[y0:y1 + 1, x0:x1 + 1]
    tex[y0:y1 + 1, x0:x1 + 1] = (reg * (1 - m) + fill * m).astype(np.uint8)
    for rings in prs:
        for r in rings:
            for sh in (0, -W):
                cv2.polylines(borders, [np.round((r + [sh, 0]) * 4).astype(np.int32)], True, 255, 2, cv2.LINE_AA, shift=2)
b = (cv2.GaussianBlur(borders, (0, 0), 0.6).astype(np.float32) / 255 * 0.75)[..., None]
tex = (tex * (1 - b) + np.array([48, 20, 27]) * b).astype(np.uint8)
cv2.imwrite('/home/claude/colors/engine/public/earth_flags.jpg', tex, [cv2.IMWRITE_JPEG_QUALITY, 92])
cv2.imwrite('/tmp/earth_small.jpg', cv2.resize(tex, (1600, 800)))
print('ok')
