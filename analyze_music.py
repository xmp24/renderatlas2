import numpy as np, glob, os, subprocess, json
def load(f, sr=11025, dur=150):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-t', str(dur), '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32), sr
def total(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
res = []
for f in sorted(glob.glob('*.mp3')):
    y, sr = load(f); n = 1024; hop = 512
    fr = np.lib.stride_tricks.sliding_window_view(y, n)[::hop] * np.hanning(n)
    S = np.abs(np.fft.rfft(fr)); fq = np.fft.rfftfreq(n, 1 / sr)
    rms = np.sqrt((fr ** 2).mean(1)); cen = (S * fq).sum(1) / (S.sum(1) + 1e-9)
    flux = np.maximum(0, np.diff(np.log1p(S), axis=0)).sum(1); flux -= flux.mean()
    ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]; fps = sr / hop
    lags = np.arange(len(ac)) / fps; m = (lags > 60 / 190) & (lags < 60 / 70)
    bpm = 60 / lags[m][np.argmax(ac[m])]
    # chroma-ish major/minor
    pc = np.zeros(12); mask = (fq > 80) & (fq < 2000)
    notes = np.round(12 * np.log2(fq[mask] / 440)) % 12
    for k in range(12): pc[k] = S[:, mask][:, notes == k].sum()
    pc = np.roll(pc, -3)  # A-based -> C-based
    maj = np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]); mnr = np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
    sm = max(np.corrcoef(np.roll(maj, k), pc)[0, 1] for k in range(12)); sn = max(np.corrcoef(np.roll(mnr, k), pc)[0, 1] for k in range(12))
    r = dict(f=f, dur=round(total(f)), bpm=round(bpm), energy=round(float(rms.mean()) * 100, 1), dyn=round(float(rms.std() / (rms.mean() + 1e-9)), 2), bright=round(float(np.median(cen))), mode='min' if sn > sm else 'maj')
    res.append(r); print(f"{f[:64]:64s} {r['dur']:4d}s {r['bpm']:4d} E{r['energy']:5.1f} B{r['bright']:5d} {r['mode']}", flush=True)
json.dump(res, open('analysis.json', 'w'))
