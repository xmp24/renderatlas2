import json,sys
sys.path.insert(0,'/home/claude/ng117/plan')
from dub import D
P={};t=0
for n,(l,L) in D.items():
    m=json.load(open(f'/home/claude/ng117/sp/src/shorts/s{n}.json'))['msgs'];assert len(m)==len(L),(n,len(m),len(L))
    pr=' [pause] '.join(x['voz'].split('] ')[0]+'] '+y for x,y in zip(m,L));P[f'd{n}']=dict(lines=[x['id'] for x in m],prompt=pr,txt={x['id']:y for x,y in zip(m,L)},lang=l);t+=len(pr)
json.dump(P,open('/home/claude/ng117/data/tomas_dub.json','w'),ensure_ascii=False,indent=1);print(t)
