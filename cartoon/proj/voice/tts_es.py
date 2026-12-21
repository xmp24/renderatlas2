import numpy as np, soundfile as sf, json, sys
from kokoro_onnx import Kokoro
k = Kokoro("/home/claude/kokoro/kokoro-v1.0.onnx", "/home/claude/kokoro/voices-v1.0.bin")
v = k.get_voice_style("em_alex")
lines=[l.strip() for l in open("voice/lines.txt") if l.strip()]
PAUSE=[1.0,0.45,0.2,0.3,0.5,0.25,0.9,0.5,0.4,0.25,0.4,0.45,1.0,0.4,0.35,1.4,1.3]
speed=float(sys.argv[1]) if len(sys.argv)>1 else 1.12
sr=24000; t=0.2; out=[np.zeros(int(sr*0.2))]; segs=[]
for i,l in enumerate(lines):
    a,sr=k.create(l,voice=v,speed=speed,lang="es")
    nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-240):nz[-1]+480]
    segs.append([round(t,3),round(t+len(a)/sr,3),l]); out.append(a); t+=len(a)/sr
    out.append(np.zeros(int(sr*PAUSE[i]))); t+=PAUSE[i]
y=np.concatenate(out).astype(np.float32); sf.write("voice/voice24.wav",y,sr)
json.dump(segs,open("voice/segs.json","w"),ensure_ascii=False,indent=0)
for s in segs: print("%6.2f %6.2f  %s"%tuple(s))
print("total %.2f"%t)
