import cv2, numpy as np, json, sys
v = sys.argv[1]
cap = cv2.VideoCapture(f"src/{v}.mp4")
W, H = 304, 540  # half-res analysis
prev = None; prevg = None
rows = []
mask = np.ones((H, W), np.uint8) * 255
mask[int(H*0.62):int(H*0.78), :] = 0  # caption band
i = 0
while True:
    ok, fr = cap.read()
    if not ok: break
    f = cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    m = mask > 0
    r = {"i": i, "luma": float(g[m].mean()) / 255, "sat": float(hsv[..., 1][m].mean()) / 255,
         "lstd": float(g[m].std()) / 255,
         "p5": float(np.percentile(g[m], 5)) / 255, "p95": float(np.percentile(g[m], 95)) / 255}
    hsvb = hsv[m]
    r["hue_hist"] = np.histogram(hsvb[:, 0][hsvb[:, 1] > 60], bins=12, range=(0, 180))[0].tolist()
    # mean colour
    r["rgb"] = (f[m][:, ::-1].mean(0) / 255).round(3).tolist()
    if prev is not None:
        d = np.abs(f.astype(np.int16) - prev.astype(np.int16)).mean() / 255
        h1 = cv2.calcHist([hsv], [0, 1], None, [16, 8], [0, 180, 0, 256]); cv2.normalize(h1, h1)
        h0 = cv2.calcHist([prevhsv], [0, 1], None, [16, 8], [0, 180, 0, 256]); cv2.normalize(h0, h0)
        r["diff"] = float(d); r["hcorr"] = float(cv2.compareHist(h0, h1, cv2.HISTCMP_CORREL))
        p0 = cv2.goodFeaturesToTrack(prevg, 300, 0.01, 6, mask=mask)
        r["dx"] = r["dy"] = r["scale"] = r["rot"] = 0.0; r["nt"] = 0
        if p0 is not None and len(p0) > 10:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(prevg, g, p0, None, winSize=(21, 21), maxLevel=3)
            gd = st.ravel() == 1
            if gd.sum() > 10:
                M, inl = cv2.estimateAffinePartial2D(p0[gd], p1[gd], method=cv2.RANSAC, ransacReprojThreshold=2)
                if M is not None:
                    s = float(np.hypot(M[0, 0], M[1, 0]))
                    r["dx"] = float(M[0, 2]) * 2; r["dy"] = float(M[1, 2]) * 2  # full-res px
                    r["scale"] = s; r["rot"] = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
                    r["nt"] = int(inl.sum())
    rows.append(r)
    prev = f; prevg = g; prevhsv = hsv; i += 1
json.dump(rows, open(f"{v}_measure.json", "w"))
print(v, i)
