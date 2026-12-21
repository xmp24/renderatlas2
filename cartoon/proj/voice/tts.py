import numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro("/home/claude/kokoro/kokoro-v1.0.onnx", "/home/claude/kokoro/voices-v1.0.bin")
v = 0.5*k.get_voice_style("am_michael") + 0.5*k.get_voice_style("am_onyx")
# spoken forms for numbers
SUB = {"1925": "nineteen twenty-five", "André": "Ahndray", "Poisson": "Pwahsson"}
lines = [l.strip() for l in open("voice/lines.txt") if l.strip()]
PAUSE = [0.3]*len(lines); PAUSE[0]=0.25; PAUSE[1]=0.45; PAUSE[3]=0.25; PAUSE[4]=0.4; PAUSE[6]=0.35; PAUSE[9]=0.3; PAUSE[11]=0.4; PAUSE[12]=0.35; PAUSE[13]=0.35; PAUSE[15]=0.45
speed = float(sys.argv[1]) if len(sys.argv)>1 else 1.1
out=[]; segs=[]; t=0.25; sr=24000
out.append(np.zeros(int(sr*0.25)))
for i,l in enumerate(lines):
    s=l
    for a,b in SUB.items(): s=s.replace(a,b)
    a, sr = k.create(s, voice=v, speed=speed, lang="en-us")
    # trim leading/trailing silence
    nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-240):nz[-1]+480]
    segs.append((t, t+len(a)/sr, s)); out.append(a); t+=len(a)/sr
    p=PAUSE[i] if i<len(lines)-1 else 0.6
    out.append(np.zeros(int(sr*p))); t+=p
y=np.concatenate(out).astype(np.float32)
sf.write("voice/voice24.wav", y, sr)
import json; json.dump(segs, open("voice/segs.json","w"), indent=0)
nw=sum(len(l.split()) for l in lines); print("dur %.2f s, words %d, words/s %.2f"%(t, nw, nw/t))
