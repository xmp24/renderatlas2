# Efectos suaves del Short (aire, golpes de cartón, fichas). Lo lanza kit.py video
import json,os,sys,wave
SOLO_MUS=bool(os.environ.get('SOLO_MUS')) # solo guitarra y ritmo, sin efectos ni marimba
SOLO_FX=bool(os.environ.get('SOLO_FX')) # solo roces y aire, sin melodía ni marimba
import numpy as np
from PIL import Image
SN=os.environ['SN'];raiz=sys.argv[1];SR=44100;rng=np.random.default_rng(5)
g=json.load(open(f'{raiz}/src/shorts/{SN}.json',encoding='utf-8'));D=json.load(open(f'{raiz}/src/shorts/{SN}_dur.json',encoding='utf-8'));P=json.load(open(f'{raiz}/src/shorts/{SN}_pal.json',encoding='utf-8'))
t=0;T={}
for m in g['msgs']:
    t+=m['antes'];T[m['id']]=(t,t+D[m['id']]);t+=D[m['id']]+.06
TOT=t-.06+.5;N=int(TOT*SR);mus=np.zeros(N);fx=np.zeros(N)
w=lambda i,k:T[i][0]+P[i][k]
def ks(f,d,br=.5):
    n=int(d*SR);p=int(SR/f);b=rng.uniform(-1,1,p)
    for _ in range(3): b=(b+np.roll(b,1))*.5
    o=np.zeros(n);o[:p]=b[:n] if n<p else b
    i=p
    while i<n: # por bloques de un periodo
        k=min(p,n-i);prev=o[i-p:i-p+k];pre2=np.concatenate(([o[i-p-1] if i>p else 0],prev[:-1]));o[i:i+k]=.996*(br*prev+(1-br)*pre2);i+=k
    o*=np.minimum(1,np.arange(n)/60)*np.minimum(1,(n-np.arange(n))/2000);return o/(np.abs(o).max()+1e-9)
def pon(b,s,t0,v):
    if (SOLO_FX and b is mus) or (SOLO_MUS and b is fx): return
    i=int(max(0,t0)*SR);j=min(N,i+len(s))
    if i<N:b[i:j]+=s[:j-i]*v
def baja(x,k):
    c=np.cumsum(np.concatenate((np.zeros(k),x)));return (c[k:]-c[:-k])/k
BPM=112;ng=60/BPM
M=lambda n:440*2**((n-69)/12)
AC=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]] # Re Sim Sol La
sil=[]
ritmo=[0,1.5,2,3,3.5]
b=0;tt=0.
while tt<TOT:
    a=AC[(b//2)%4];bar=tt
    for r in range(8):
        q=bar+r*ng/2
        if q>=TOT: break
        calla=any(x<=q<y for x,y in sil)
        if calla:
            if r%4==0: pon(mus,ks(M(a[1]),1.1),q,.35)
            continue
        pon(mus,ks(M(a[[0,2,1,3,2,3,1,2][r]]+12),.9),q+rng.uniform(0,.008),.42 if r%2==0 else .3)
        if r in(0,3,6): pon(mus,ks(M(a[0]-12+ (7 if r==6 else 0)),.7,.5),q,.75)
        if r in(2,6):
            for k,n in enumerate(a): pon(mus,ks(M(n+12),.35),q+k*.009,.2)
        s=rng.normal(0,1,int(.06*SR));s=np.diff(s,prepend=0)*np.sin(np.linspace(0,np.pi,len(s)))**2;pon(mus,s,q,.035 if r%2 else .02)
        if r%4==2: # palma suave
            s=baja(rng.normal(0,1,int(.09*SR)),4)*np.exp(-np.arange(int(.09*SR))/SR/.02);pon(mus,s,q,.4)
    tt+=4*ng;b+=1
def aire(d,v0=90,v1=14):
    n=int(d*SR);x=rng.normal(0,1,n);a=baja(x,v0)*np.sqrt(v0);c=baja(x,v1)*np.sqrt(v1);u=np.linspace(0,1,n)
    return (a*(1-u)+c*u)*np.sin(np.pi*u)**2
def cuerda(d): # roce de cuerda/papel al estirar
    n=int(d*SR);x=np.arange(n)/SR;s=baja(rng.normal(0,1,n),9)*3;return s*(.5+.5*np.sin(2*np.pi*(9+6*x/d)*x))**3*np.sin(np.pi*np.clip(x/d,0,1))**.5
def toc(f=520): x=np.arange(int(.12*SR))/SR;return np.sin(2*np.pi*f*x*(1-.6*x))*np.exp(-x/.025)
def marimba(n,d=.5):
    if SOLO_FX: return np.zeros(10)
    x=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*M(n)*x)+.25*np.sin(2*np.pi*M(n)*4*x)*np.exp(-x/.04))*np.exp(-x/.16)
CFG=json.load(open(f'{raiz}/src/shorts/{SN}_cfg.json',encoding='utf-8'));MA=CFG['mares']
V=[(T['h2'][1]-.02,T['a2'][0]-.22,MA[0]),(T['b1'][1]+.02,T['b2'][0]-.42,MA[1]),(T['c1'][1]+.02,T['c2'][0]-.3,MA[2])]
def taladro(d,g=1.): # motor grave y suave con vibración
    n=int(d*SR);x=np.arange(n)/SR;f=78+5*np.sin(2*np.pi*1.7*x);p=2*np.pi*np.cumsum(f)/SR
    s=np.sin(p)+.5*np.sin(2*p)+.25*np.sin(3*p+.4);s*=.65+.35*np.sin(2*np.pi*23*x);s+=baja(rng.normal(0,1,n+12),12)[:n]*1.6*(.6+.4*np.sin(2*np.pi*23*x))
    return s*g*np.minimum(1,x/.08)*np.minimum(1,(d-x)/.12)
def retumbo(d):
    n=int(d*SR);x=np.arange(n)/SR;s=baja(baja(rng.normal(0,1,n+400),180),120)[:n];s/=np.abs(s).max()+1e-9;return s*np.minimum(1,x/.25)*np.minimum(1,(d-x)/.25)
def posa():
    n=int(.22*SR);x=np.arange(n)/SR;s=np.sin(2*np.pi*(95-120*x)*x)*np.exp(-x/.05);r=baja(rng.normal(0,1,n+6),6)[:n]*np.exp(-x/.018);return (s+.8*r)*np.minimum(1,x/.002)
def chof(d=.8): # salpicón
    n=int(d*SR);x=np.arange(n)/SR;s=baja(rng.normal(0,1,n+5),5)[:n]*np.exp(-x/.16)+baja(rng.normal(0,1,n+40),40)[:n]*3*np.exp(-x/.1);return s*np.minimum(1,x/.012)
def beee(f=420,d=.5): # oveja
    n=int(d*SR);x=np.arange(n)/SR;p=2*np.pi*np.cumsum(f*(1-.12*x/d)*(1+.03*np.sign(np.sin(2*np.pi*11*x))))/SR
    s=sum(np.sin(k*p)*np.exp(-((k*f-1100)/900)**2) for k in range(1,9));return s*(.6+.4*np.sin(2*np.pi*11*x))*np.minimum(1,x/.04)*np.minimum(1,(d-x)/.12)
def tierra(): # terrones que caen
    o_=np.zeros(int(.7*SR))
    for k in range(12):
        s=baja(rng.normal(0,1,int(.05*SR)),10)*np.hanning(int(.05*SR)-9)[:int(.05*SR)-9].mean() if False else baja(rng.normal(0,1,int(.05*SR)),10);s=s*np.exp(-np.arange(len(s))/SR/.012);i_=int(rng.uniform(.0,.55)*SR);o_[i_:i_+len(s)]+=s*rng.uniform(.5,1)
    return o_
pon(fx,taladro(V[0][0]),0,.05);pon(fx,taladro(V[1][0]-T['b1'][0]+.2),T['b1'][0]-.2,.05);pon(fx,taladro(V[2][0]-T['c1'][0]+.3,1.1),T['c1'][0]-.3,.05);pon(fx,taladro(TOT-T['e1'][0]),T['e1'][0],.045)
for a_,b_,m_ in V:
    pon(fx,aire(.5,60,12),a_-.08,.07);pon(fx,retumbo(b_-a_+.2),a_,.3);pon(fx,taladro(b_-a_),a_+.05,.04)
    pon(fx,aire(.45,40,10),b_-.12,.07)
    if m_: pon(fx,chof(.9),b_+.05,.5);pon(fx,chof(.5),b_+.82,.3)
    else: pon(fx,posa(),b_+.05,.8);pon(fx,tierra(),b_+.2,.8);pon(fx,posa(),b_+.82,.5)
pon(fx,posa(),w('b1',0)+.45,.4);pon(fx,chof(.45),T['a3'][0]-.3,.22)  # Australia llega surfeando
def trompa(d=.55,f=310): # elefante: barrido suave y limpio, sin saturar
    n=int(d*SR);x=np.arange(n)/SR;fr=f*(1+.35*np.sin(np.pi*x/d));p=2*np.pi*np.cumsum(fr)/SR;s_=np.sin(p)+.35*np.sin(2*p)+.15*np.sin(3*p);return s_*np.sin(np.pi*x/d)**1.5
AN=CFG.get('animal','')
for k_,(a_,b_,m_) in enumerate(V):
    if m_: continue
    if AN=='oveja': pon(fx,beee(),b_+.9,.05);pon(fx,beee(470,.4),b_+1.5,.035)
    elif AN=='vaca': pon(fx,trompa(.7,150),b_+.9,.06)
pon(fx,chof(.5),T['c3'][0]-.14,.28)
for k,r_ in enumerate((.3,.42,.55,.68) if CFG.get('salpica') else ()): pon(fx,chof(.45),T['d1'][0]+r_-.1,.2);pon(fx,chof(.4),T['d1'][0]+r_+.48,.15)
for q in(T['a3'][1]-.06,w('b3',2)-.1,T['b3'][1],T['c3'][0]-.2,T['d1'][0]-.25,T['e1'][0]-.6): pon(fx,aire(.65,60,12),q,.035)
gan=np.ones(N)
for a,c in T.values(): gan[int(max(0,a-.1)*SR):int((c+.12)*SR)]=.5
k=int(.09*SR);gan=np.convolve(np.pad(gan,(k,k),mode='edge'),np.ones(k)/k,mode='same')[k:-k]
mus=mus/max(1e-9,np.abs(mus).max())*.34*gan
o=mus+fx*.8;o[-int(.12*SR):]*=np.linspace(1,.3,int(.12*SR));o=np.tanh(o*1.05)
pcm=(np.repeat(o[:,None],2,1)*32767*.85).astype('<i2')
with wave.open(f'{raiz}/public/shorts/{SN}/{"fx" if SOLO_FX else "guitarra" if SOLO_MUS else "cama"}.wav','w') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes(pcm.tobytes())
print('ok',round(TOT,2))
