import json, sys, soundfile as sf, numpy as np
from kokoro import KPipeline
voice=sys.argv[1]; speed=float(sys.argv[2])
p=KPipeline(lang_code='a')
import os; d=json.load(open(os.environ.get('SCRIPT','script.json'))); meta=[]
import os; os.makedirs('vo',exist_ok=True)
for sid,txt in d:
    audio=[]; words=[]; off=0.0
    for r in p(txt, voice=voice, speed=speed, split_pattern=None):
        a=r.audio.numpy() if hasattr(r.audio,'numpy') else np.asarray(r.audio)
        for tk in (r.tokens or []):
            if tk.start_ts is not None: words.append([tk.text, off+tk.start_ts, off+(tk.end_ts or tk.start_ts)])
        audio.append(a); off+=len(a)/24000
    a=np.concatenate(audio); sf.write(f'vo/{voice}_{sid}.wav',a,24000)
    meta.append([sid,len(a)/24000,words])
json.dump(meta,open(f'vo/{voice}_meta.json','w'))
print(voice, sum(m[1] for m in meta))
