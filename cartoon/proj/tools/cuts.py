import json, numpy as np, sys
v = sys.argv[1]
R = json.load(open(f"{v}_measure.json"))
n = len(R)
d = np.array([r.get("diff", 0) for r in R]); hc = np.array([r.get("hcorr", 1) for r in R])
nt = np.array([r.get("nt", 0) for r in R])
med = np.array([np.median(d[max(0, i-6):i+7]) for i in range(n)])
cand = [i for i in range(1, n) if (d[i] > 0.06 and d[i] > 3*med[i]) or hc[i] < 0.55]
# merge consecutive
ev = []
for i in cand:
    if ev and i - ev[-1][-1] <= 2: ev[-1].append(i)
    else: ev.append([i])
for e in ev:
    print(f"{v} cut@{e[0]:4d} ({e[0]/30:5.2f}s) len{len(e)} diff={d[e[0]]:.3f} hc={hc[e[0]]:.2f} nt={nt[e[0]]}")
# dissolve candidates: windows where nt low and diff moderate, sustained 4-15 f
print("--- low-track windows")
low = (nt < 25) & (d > 0.012)
i = 0
while i < n:
    if low[i]:
        j = i
        while j < n and low[j]: j += 1
        if j - i >= 4: print(f"{v} lowtrack {i}-{j} ({i/30:.2f}-{j/30:.2f}s) len {j-i} meandiff {d[i:j].mean():.3f}")
        i = j
    else: i += 1
