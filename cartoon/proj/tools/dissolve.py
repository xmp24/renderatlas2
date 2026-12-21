import cv2, numpy as np, sys, glob
v = sys.argv[1]
files = sorted(glob.glob(f"{v}_all/f_*.jpg"))
F = np.stack([cv2.imread(f).astype(np.float32) / 255 for f in files])
n = len(F)
K = 5
D = np.zeros(n)
for i in range(K, n - K):
    D[i] = np.abs(F[i + K] - F[i - K]).mean()
# peaks
pk = []
for i in range(K, n - K):
    if D[i] > 0.07 and D[i] == D[max(0, i - 10):i + 11].max():
        pk.append(i)
for i in pk:
    # find extent: grow window until both ends are 'stable'
    a, b = F[i - 12 if i >= 12 else 0], F[min(n - 1, i + 12)]
    ab = np.abs(a - b).mean()
    # blend test across frames i-12..i+12
    al = []; res = []
    for j in range(max(0, i - 12), min(n, i + 13)):
        x = (F[j] - b).ravel(); y = (a - b).ravel()
        alpha = float(np.clip(x @ y / (y @ y + 1e-9), 0, 1))
        r = np.abs(F[j] - (alpha * a + (1 - alpha) * b)).mean()
        al.append(alpha); res.append(r)
    al = np.array(al)
    trans = np.where((al > 0.08) & (al < 0.92))[0]
    tl = len(trans)
    print(f"{v} peak@{i:4d} {i/30:5.2f}s D={D[i]:.3f} ab={ab:.3f} midframes={tl} maxres={max(res):.3f} alphas={' '.join(f'{x:.1f}' for x in al[::2])}")
