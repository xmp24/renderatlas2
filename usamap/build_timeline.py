# Línea de tiempo: escenas = frases del guion. Con meta de Kokoro usa duraciones reales; si no, estima.
import json, sys, os
FPS=30; LEAD=0.12; GAP=0.18
d=json.load(open('usamap/script.json'))
meta=None
if len(sys.argv)>1 and os.path.exists(sys.argv[1]): meta={m[0]:m for m in json.load(open(sys.argv[1]))}
t=0.35; sc=[]; vo=[]
for sid,txt in d:
    if meta: dur=meta[sid][1]; words=[[w,round((t+a)*FPS)] for w,a,b in meta[sid][2]]
    else:
        ws=txt.split(); dur=len(ws)*0.37+0.3; words=[[w,round((t+0.1+i*0.37)*FPS)] for i,w in enumerate(ws)]
    vo.append([sid,round(t,3)]); sc.append(dict(id=sid,start=round((t-LEAD)*FPS) if sc else 0,words=words,vdur=dur))
    t+=dur+GAP
end=t+0.6
for i,s in enumerate(sc): s['dur']=(sc[i+1]['start'] if i+1<len(sc) else round(end*FPS))-s['start']
json.dump(dict(fps=FPS,total=round(end*FPS),scenes=sc,vo=vo),open('src/timeline.json','w'))
print('total',round(end,1),'s', round(end*FPS),'frames')
