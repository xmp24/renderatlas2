import json, re, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from pocketsphinx import Decoder
y, sr = sf.read("voice/voice24.wav")
segs = json.load(open("voice/segs.json"))
words=[]
for (a,b,text) in segs:
    pad=0.1
    i0=int(max(0,a-pad)*sr); i1=int(min(len(y)/sr,b+pad)*sr)
    x=resample_poly(y[i0:i1],2,3)  # 24k->16k
    pcm=(np.clip(x,-1,1)*32767).astype(np.int16).tobytes()
    toks=[w for w in re.sub(r"[^a-z' -]"," ",text.lower().replace("-"," ")).split()]
    d=Decoder(samprate=16000, bestpath=False)
    for w_,ph in (("ahndray","AA N D R EY"),("pwahsson","P W AA S AO N"),("lustig","L UW S T IH G"),("eiffel","AY F AH L"),("lustig's","L UW S T IH G Z")):
        if d.lookup_word(w_) is None: d.add_word(w_, ph, True)
    d.set_align_text(" ".join(toks))
    d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    al=[(s.word, s.start_frame, s.end_frame-s.start_frame) for s in d.seg()]
    got=[w for w in al if w[0] not in ("<sil>","<s>","</s>","[NOISE]")]
    off=i0/sr
    if len(got)!=len(toks): print("MISMATCH", text, len(got), len(toks))
    for (w,st,du) in got:
        words.append({"w":w,"start":round(off+st/100,3),"end":round(off+(st+du)/100,3)})
json.dump(words, open("voice/words.json","w"), indent=0)
print(len(words), "words")
