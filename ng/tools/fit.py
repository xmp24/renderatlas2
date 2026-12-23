import json,math,sys,numpy as np
from PIL import Image,ImageDraw
A=json.load(open('/home/claude/ng117/data/areas.json'));P={c['n']:c['p'] for c in json.load(open('/home/claude/ng117/sp/datos/paises_mapa.json'))}
LIM={'fr':(-6,10,41,52),'es':(-10,5,35.9,44),'no':(3,32,57,71.5),'nl':(3,8,50,54),'pt':(-10,-6,36,43),'nz':(165,180,-48,-33),'cl':(-77,-66,-57,-17),'ec':(-82,-74,-6,2),'jp':(128,146,30,46),'gb':(-9,2,49,61),'dk':(7,16,54,58),'it':(6,19,35,48)}
def L(o,a,o0,a0):
    r=math.radians;l,f,f0=r(o-o0),r(a),r(a0);k=math.sqrt(2/max(.02,1+math.sin(f0)*math.sin(f)+math.cos(f0)*math.cos(f)*math.cos(l)))*6371
    return k*math.cos(f)*math.sin(l),-k*(math.cos(f0)*math.sin(f)-math.sin(f0)*math.cos(f)*math.cos(l))
def forma(k):
    R=[p[0] for p in P[A[k][0]] ] if A[k][0] in P else [p[0] for p in P['Dominican Rep.']]
    if k in LIM:
        a,b,c,d=LIM[k];R=[r for r in R if all(a<x<b and c<y<d for x,y in r)]
    if k=='fj': R=[r for r in R if all(x>0 for x,y in r)]
    big=max(R,key=len);o=sum(x for x,_ in big)/len(big);a=sum(y for _,y in big)/len(big)
    F=[[L(x,y,o,a) for x,y in r] for r in R];return F,(o,a)
ar=lambda r:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1])))/2
def mask(F,q):
    X=[p[0] for r in F for p in r];Y=[p[1] for r in F for p in r];w=int((max(X)-min(X))/q)+3;h=int((max(Y)-min(Y))/q)+3
    m=Image.new('L',(w,h));d=ImageDraw.Draw(m)
    for r in F:d.polygon([((x-min(X))/q+1,(y-min(Y))/q+1) for x,y in r],fill=1)
    return np.asarray(m,dtype=np.float32)
def mejor(h,k,q):
    H=mask(forma(h)[0],q);F=forma(k)[0];b=0
    fh=np.fft.rfft2(H,(512,512))
    for g in range(0,360,10):
        c,s=math.cos(math.radians(g)),math.sin(math.radians(g));G=[[(x*c-y*s,x*s+y*c) for x,y in r] for r in F];p=mask(G,q)
        if p.shape[0]>=H.shape[0] or p.shape[1]>=H.shape[1]: continue
        z=np.fft.irfft2(fh*np.conj(np.fft.rfft2(p,(512,512))),(512,512))[:H.shape[0]-p.shape[0],:H.shape[1]-p.shape[1]]
        b=max(b,float(z.max()/p.sum()))
    return b
if __name__=='__main__':
    for h in 'de fr gb ca au nz no se nl jp it es'.split():
        F=forma(h)[0];X=[p[0] for r in F for p in r];Y=[p[1] for r in F for p in r];q=max(max(X)-min(X),max(Y)-min(Y))/300;T=A[h][1]
        r=[]
        for k in A:
            if k!=h and .04<A[k][1]/T<.42: r.append((round(A[k][1]/T*100),k,round(mejor(h,k,q)*100)))
        r.sort(reverse=True);print(h,'poli',round(sum(map(ar,F))),T,'| >=97:',' '.join(f'{k}{p}' for p,k,f in r if f>=97),'| otros:',' '.join(f'{k}{p}/{f}' for p,k,f in r if 70<f<97 and p>=8))
