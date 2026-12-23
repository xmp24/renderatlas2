import sys,os,json,math,subprocess
sys.path[:0]=['/home/claude/ng117/plan','/home/claude/ng117/tools','/home/claude/ng117/sp/herramientas']
import kit,fit as FT0
import importlib.util
sp=importlib.util.spec_from_file_location('ft','/home/claude/ng117/tools/fit.py');FT=importlib.util.module_from_spec(sp);sp.loader.exec_module(FT)
from orden import *; from dig import D,ANT
K=28;merc=lambda a:math.degrees(math.log(math.tan(math.pi/4+math.radians(a)/2)));MW,MH=9436,4436
w=lambda lo:lo+360 if lo<-132 else lo
G=lambda lo,la:((lo+132)*K,(merc(66)-merc(la))*K)
inv=lambda X,Y:(X/K-132,math.degrees(2*math.atan(math.exp(math.radians(merc(66)-Y/K)))-math.pi/2))
anti=lambda lo,la:(round(w(lo+180 if lo<=0 else lo-180),3),round(-la,3))
B=kit.banderas()
def seco(X,Y,m=70): return not any(kit.tierra(*inv(X+a*m,Y+b*m)) for a,b in((0,0),(1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1)))
SHELF=[[168,-77.6],[172,-77.6],[178,-77.9],[185,-78.3],[190,-78.35],[196,-78.45],[200,-78.2],[203,-77.7],[207,-78],[212,-80],[212,-85.2],[160,-85.2],[160,-80]]
for c in sys.argv[1:] or list(D):
    d=D[c];N=BY['dig',c];Z=[anti(*o) for o in d['O']]
    for o,z,m in zip(d['O'],Z,d['mar']):
        en=kit.tierra(*z)
        if bool(en)==bool(m) and not(c=='no'): print('  aviso',c,o,z,'tierra' if en else 'mar',en)
    R=[([115,22] if d['mar'][i] else [-113,80] if i!=1 else [-129,-30]) for i in range(3)]
    bar=[];bal=[]
    for i,z in enumerate(Z):
        X,Y=G(*z);cs=[(-270,-175),(280,-190),(-300,150),(320,-60),(-330,-20),(0,-330)];bar.append(next((q for q in cs if seco(X+q[0],Y+q[1])),None))
        cs=[(300,170),(-290,190),(330,30),(-330,60),(40,300)];bal.append(next((q for q in cs if seco(X+q[0],Y+q[1],110)),None))
    par=[]
    for i,z in enumerate(d['O']+Z):
        X,Y=G(*z)
        if (Y<250 or Y>MH-250) and (kit.tierra(*z) or not seco(X,Y,400)):
            f=f'p_{c}{i}.jpg';W0=1900;par.append([f,round(X-W0/2),round(Y-W0/2),W0,W0])
            if not os.path.exists('public/shorts/parches/'+f): subprocess.run(['python3','../tools/parche.py','public/shorts/parches/'+f,str(X-W0/2),str(Y-W0/2),str(W0)],check=True)
    F=[]
    for r in [p[0] for p in FT.P[FT.A[c][0]]]:
        lim=FT.LIM.get(c)
        if c=='no': lim=(3,35,57,81.5)
        if c=='jp': lim=(122,150,23,46)
        if lim and not all(lim[0]<x<lim[1] and lim[2]<y<lim[3] for x,y in r): continue
        if len(r)<12 and c in('ca','au'): continue
        q=[[round(w(x+180 if x<=0 else x-180),2),round(-y,2)] for x,y in r]
        F.append(q)
    for x in d['res']+d['trav']+[d['mof'],d['esp'],d['mof2'],d['esp3']]: assert x in B or x in kit.CON_BOLA or x=='aq',x
    if c not in('no','ca','nl'):
        pts=[G(*q) for r in F for q in r];xs=[p[0] for p in pts];ys=[p[1] for p in pts];zz=min(d['ovz']*1.15,760/(max(xs)-min(xs)),430/(max(ys)-min(ys)))
        d['ovz']=round(zz,2);d['ovw']=[round(v,2) for v in inv((max(xs)+min(xs))/2-30/zz,(max(ys)+min(ys))/2+150/zz)]
    cfg=dict(tipo='agujero',fx='audio_agujero_gen.py',mares=d['mar'],animal={'oveja':'oveja','vaca':'vaca','toro':'vaca'}.get(next((a for a,m in zip(d['anim'],d['mar']) if not m),''),''),salpica=bool(d['sal']),SN=f's{N}',O=d['O'],D=Z,R=R,mof=d['mof'],esp=d['esp'],mof2=d['mof2'],esp3=d['esp3'],res=d['res'],trav=d['trav'],
      mar=[bool(x) for x in d['mar']],anim=d['anim'],hielo=d.get('hielo'),dist=d['dist'],c3=[[d['trav'][i],'mar' if d['mar'][i] else d['res'][i],d['c3'][i]] for i in range(3)],gen=d['gen'],genz=.138,ovw=d['ovw'],ovz=d['ovz'],tnom=NOM[c],tcol=d['tcol'],
      sal=[[d['trav'][0],*anti(lo,la),.3+.13*i] for i,(n,lo,la) in enumerate(d['sal'])],saln=[n for n,_,_ in d['sal']],card=d['card'],colS=d['colS'],sombra=F,parches=par,barco=bar,ballena=bal,iss=d.get('iss'),volcan=d.get('volcan'),isla=d.get('isla'),hielos=[SHELF] if c=='no' else [])
    kit.guardar(kit.J(N,'_cfg'),cfg);res=d['res'];tv=d['trav']
    Q={'h1':tv[0],'h2':d['mof'],'a1':tv[0],'a2':tv[0],'a3':res[0],'b1':tv[1],'b2':tv[1],'b3':res[1],'c1':tv[2],'c2':tv[2],'c3':res[2],'d1':res[2],'e1':tv[0]}
    CA={'h1':'decidido','h2':'risa','a1':'grito','a2':'miedo' if d['mar'][0] else 'feliz','a3':'risa','b1':'decidido','b2':'duda','b3':'risa','c1':'chulo','c2':'grito' if d['mar'][2] else 'feliz','c3':'risa','d1':'feliz','e1':'feliz'}
    assert list(d['T'])==list(ANT)
    kit.guardar(kit.J(N),dict(titulo=f'IF YOU DIG FROM {NOM[c]}, WHERE DO YOU LAND?',_fuentes='Antípodas y distancias calculadas con Natural Earth 1:10m',msgs=[dict(id=i,quien=Q[i],cara=CA[i],antes=ANT[i],texto=t,voz=f'[{em}] '+t.replace('…','...'),estab=.5) for i,(em,t) in d['T'].items()]))
    os.makedirs(f'public/shorts/s{N}',exist_ok=True);kit.provisional(N);print('DIG',N,c,'parches',len(par),'barco',bar,'bal',bal)
kit.registrar()
