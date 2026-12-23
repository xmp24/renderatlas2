import json,sys
sys.path.insert(0,'/home/claude/ng117/plan')
from orden import *
R='/home/claude/ng117/sp/src/shorts/';P={};t=0
for n,_,_ in SH:
    m=json.load(open(R+f's{n}.json'))['msgs'];pr=' [pause] '.join(x['voz'] for x in m);P[n]={'lines':[x['id'] for x in m],'prompt':pr};t+=len(pr)
json.dump(P,open('/home/claude/ng117/data/tomas_en.json','w'),ensure_ascii=False,indent=1)
print(t,{k:len(v['prompt']) for k,v in P.items()})
if len(sys.argv)>1: print(P[int(sys.argv[1])]['prompt'])
