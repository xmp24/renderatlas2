FIT='de fr gb es it jp ca nl au no nz se'.split()
DIG='jp es de gb fr nl it nz ca se au no'.split()
NOM=dict(de='GERMANY',fr='FRANCE',gb='THE UK',ca='CANADA',au='AUSTRALIA',nz='NEW ZEALAND',no='NORWAY',se='SWEDEN',nl='THE NETHERLANDS',jp='JAPAN',it='ITALY',es='SPAIN')
FILE=dict(de='germany',fr='france',gb='uk',ca='canada',au='australia',nz='new_zealand',no='norway',se='sweden',nl='netherlands',jp='japan',it='italy',es='spain')
LANG=dict(de='de',fr='fr',no='no',se='sv',nl='nl',jp='ja',it='it',es='es')
SH=[]
for i in range(12): SH+=[(2*i+1,'fit',FIT[i]),(2*i+2,'dig',DIG[i])]
BY={(t,c):n for n,t,c in SH}
def fname(n):
    _,t,c=SH[n-1];return f"{n:02d}_{'countries_fit' if t=='fit' else 'dig_hole'}_{FILE[c]}"
def frames(n):
    import json,math
    R='/home/claude/ng117/sp/src/shorts/s%d'%n;m=json.load(open(R+'.json'))['msgs'];D=json.load(open(R+'_dur.json'));t=0
    for x in m: t+=x['antes'];t+=D[x['id']]+.06
    return math.ceil((t-.06+.5)*60)
if __name__=='__main__':
    for a,b in zip(SH,SH[1:]): assert a[2]!=b[2],(a,b)
    print([(n,t,c) for n,t,c in SH])
