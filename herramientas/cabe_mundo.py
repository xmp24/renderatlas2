# Geometría de «¿cuántos caben?» con áreas reales. La lanza kit.py mapa; los datos salen de sN_cfg.json y datos/paises.json
import json,math,sys
import numpy as np
from PIL import Image,ImageDraw
sys.stdout.reconfigure(encoding="utf-8")
raiz,SN=sys.argv[1],sys.argv[2];J=lambda p:json.load(open(raiz+'/'+p,encoding='utf-8'))
FI=J(f'src/shorts/{SN}_cfg.json');PP={k:(v['mapa'],v['lon'],v['lat'],v['ventana'],v['km2']) for k,v in J('datos/paises.json').items()}
P={c['n']:c['p'] for c in J('datos/paises_mapa.json')};BAN=J('src/shorts/banderas_cabe.json')
CF={**FI['mapa'],'h':FI['anfitrion'],'o':FI['seis']};SL=('uy','pt','cu','ch','be','cr');real=dict(zip(SL,CF['o']));real['es']=CF['h'];CF['real']=real;CF['orden2']=CF.get('orden2',('ch','be','cr'))
CF.setdefault('angs',{})
def laea(o,a,o0,a0):
    r=math.radians;l,f,f0=r(o-o0),r(a),r(a0);k=math.sqrt(2/max(.02,1+math.sin(f0)*math.sin(f)+math.cos(f0)*math.cos(f)*math.cos(l)))*6371
    return k*math.cos(f)*math.sin(l),-k*(math.cos(f0)*math.sin(f)-math.sin(f0)*math.cos(f)*math.cos(l))
ar=lambda r:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1])))/2
A=CF['A'];C={'es':PP[CF['h']],**{k:PP[CF['o'][i]] for i,k in enumerate(SL)}};F={};H={};E=CF['E'];X0,X1,Y0,Y1=CF['rect'];O0,A0=CF['C'];casa={};conv={};lej=[]
gx=lambda o,a:(lambda p:((p[0]-X0)*E,(p[1]-Y0)*E))(laea(o,a,O0,A0))
for k,(n,o0,a0,(x0,x1),km) in C.items():
    R=[p[0] for p in P[n]]
    if n=='Russia':R=[[(o+360 if o<-20 else o,a) for o,a in r] for r in R];R=[r for r in R if not all(32<o<37 and 44<a<46.3 for o,a in r)]
    la=CF.get('lat') if k=='es' else None
    R=[r for r in R if all(x0<o<x1 and (n!='Spain' or a>35.9) and (la is None or la[0]<a<la[1]) for o,a in r)]
    F[k]=[[laea(o,a,*((O0,A0) if k=='es' else (o0,a0))) for o,a in r] for r in R]
    mn=A*(.08 if k=='es' else .3) if km>20*A else 0.05
    keep=[i for i,r in enumerate(F[k]) if ar(r)>mn] or [max(range(len(F[k])),key=lambda i:ar(F[k][i]))];R=[R[i] for i in keep];F[k]=[F[k][i] for i in keep]
    cx,cy=gx(o0,a0);W_,H_=(X1-X0)*E,(Y1-Y0)*E;co=math.cos(0);lejos=not(0<cx<W_ and 0<cy<H_)
    if lejos: # casa fuera del mapa: se deja rígida, justo al otro lado del borde
        cx,cy=(-1500 if cx<0 else W_+1500 if cx>W_ else cx),(-1500 if cy<0 else H_+1500 if cy>H_ else cy);H[k]=[[(cx+x*E,cy+y*E) for x,y in r] for r in F[k]];conv[k]=0;lej.append(k)
    else:
        H[k]=[[gx(o,a) for o,a in r] for r in R];u=gx(o0,a0+1);conv[k]=round(math.degrees(math.atan2(u[0]-cx,cy-u[1])),1)
    casa[k]=[round(cx,1),round(cy,1)]
    print(k,real[k],'fuera' if lejos else 'dentro','casa',casa[k],'anillos',len(F[k]),'km2 polígono',round(sum(ar(r) for r in F[k])),'oficial',km)
bx=[p[0] for r in F['es'] for p in r];by=[p[1] for r in F['es'] for p in r];cxh,cyh=(min(bx)+max(bx))/2,(min(by)+max(by))/2
F['es']=[[(x-cxh,y-cyh) for x,y in r] for r in F['es']];AX,AY=(cxh-X0)*E,(cyh-Y0)*E
aM=lambda x,y:(round(AX+x*E,1),round(AY+y*E,1))
hx=[p[0] for r in F['es'] for p in r];hy=[p[1] for r in F['es'] for p in r]
Q=max(max(hx)-min(hx),max(hy)-min(hy))/400;OX=-min(hx)+10*Q;OY=-min(hy)+10*Q;W=int((max(hx)-min(hx))/Q)+20;HH=int((max(hy)-min(hy))/Q)+20
def mask(R,w,h,ox,oy,q):
    m=Image.new('L',(w,h));d=ImageDraw.Draw(m)
    for r in R:d.polygon([((x+ox)/q,(y+oy)/q) for x,y in r],fill=1)
    return np.asarray(m).astype(np.float32)
def gira(R,g):
    c,s=math.cos(g),math.sin(g);return [[(x*c-y*s,x*s+y*c) for x,y in r] for r in R]
L=mask(F['es'],W,HH,OX,OY,Q);pos={}
def pon(k,angs,L):
    b=(-1,);fm=np.fft.rfft2(L,(512,512))
    for g in angs:
        R=gira(F[k],math.radians(g));X=[p[0] for r in R for p in r];Y=[p[1] for r in R for p in r];p=mask(R,int((max(X)-min(X))/Q)+2,int((max(Y)-min(Y))/Q)+2,-min(X),-min(Y),Q)
        if p.shape[0]>=HH or p.shape[1]>=W: continue
        c=np.fft.irfft2(fm*np.conj(np.fft.rfft2(p,(512,512))),(512,512))[:HH-p.shape[0],:W-p.shape[1]]
        i=np.unravel_index(c.argmax(),c.shape);f=c.max()/p.sum()
        if f>b[0]+(.004 if b[0]>0 else 0):b=(float(f),g,int(i[1])*Q-OX-min(X),int(i[0])*Q-OY-min(Y),i,p)
    f,g,x,y,i,p=b;L[i[0]:i[0]+p.shape[0],i[1]:i[1]+p.shape[1]]*=1-p;print(k,'DENTRO',round(f,3),'giro',g,'pos',round(x),round(y));pos[k]=(x,y,g)
TODOSG=[0]+[v for g in range(10,181,10) for v in(g,-g)]
for k in('uy','pt','cu'):pon(k,CF['angs'].get(k,TODOSG if k=='uy' else [0]+[v for g in range(10,91,10) for v in(g,-g)]),L)
for k,(dx,dy) in CF.get('empuja',{}).items(): pos[k]=(pos[k][0]+dx,pos[k][1]+dy,pos[k][2])
s=math.sqrt(2*A/(3*math.sqrt(3)));q=Q/2;m=mask(F['es'],2*W,2*HH,OX,OY,q)
yy,xx=np.nonzero(m);X=(xx+.5)*q-OX;Y=(yy+.5)*q-OY
def hexes(X,Y,q):
    w=math.sqrt(3)*s;a=(X*math.sqrt(3)/3-Y/3)/s;b=(Y*2/3)/s;c=-a-b;ra,rb,rc=np.round(a),np.round(b),np.round(c);da,db,dc=abs(ra-a),abs(rb-b),abs(rc-c)
    ra=np.where((da>db)&(da>dc),-rb-rc,ra);rb=np.where((db>dc)&~((da>db)&(da>dc)),-ra-rc,rb)
    D={}
    for i,j in zip(ra.astype(int),rb.astype(int)):D[(i,j)]=D.get((i,j),0)+q*q
    return [(w*(i+j/2),1.5*s*j,n/A) for (i,j),n in D.items()]
T=hexes(X,Y,q);tot=sum(t[2] for t in T);u=lambda t:t[0];v=lambda t:t[1]
print('piezas',len(T),'equivalen a',round(tot,1))
def poli(d,w,h): # forma de la bandera -> polígono en píxeles de la caja
    t,v,_=d;m=min(w,h)
    if t=='r':return [(v[0]*w,v[1]*h),(v[2]*w,v[1]*h),(v[2]*w,v[3]*h),(v[0]*w,v[3]*h)]
    if t=='p':return [(x*w,y*h) for x,y in v]
    n=24 if t=='c' else 10
    return [(v[0]*w+v[2]*m*(1 if t=='c' or z%2==0 else .4)*math.cos(z/n*2*math.pi-math.pi/2),v[1]*h+v[2]*m*(1 if t=='c' or z%2==0 else .4)*math.sin(z/n*2*math.pi-math.pi/2)) for z in range(n)]
def bandera(k,w,h):
    q=300/max(w,h);w,h=max(8,w*q),max(8,h*q);f=BAN[real[k]];im=Image.new('RGB',(int(w),int(h)));d=ImageDraw.Draw(im);S_=sum(z[0] for z in f['b']);ac=0
    for z,c in f['b']:
        a=ac/S_;ac+=z;b=ac/S_;d.rectangle((a*w,0,b*w,h) if f['eje']=='u' else (0,a*h,w,b*h),fill=c)
    for z in f['d']:d.polygon(poli(z,w,h),fill=z[2])
    return im
def color(im,a,b):return '#%02x%02x%02x'%im.getpixel((min(im.width-1,int(a*im.width)),min(im.height-1,int(b*im.height))))
def rangos(ts,f,o):
    y0=min(map(o,ts));y1=max(map(o,ts));fila={}
    for t in ts:
        c=round(o(t)/(1.5*s));z=fila.setdefault(c,[9e9,-9e9]);z[0]=min(z[0],f(t));z[1]=max(z[1],f(t))
    h=(y1-y0)/(1.5*s)+1;r=[]
    for t in ts:
        z=fila[round(o(t)/(1.5*s))];r.append((max(0,min(1,(f(t)-z[0])/max(1,z[1]-z[0]))),max(0,min(.999,((o(t)-y0)/(1.5*s)+.5)/h))))
    return r
def rangos_caja(ts,f,o): # coordenadas dentro de la caja de la región (la bandera se ve entera)
    x0,x1,y0,y1=min(map(f,ts)),max(map(f,ts)),min(map(o,ts)),max(map(o,ts))
    return [((f(t)-x0)/max(1,x1-x0),min(.999,(o(t)-y0)/max(1,y1-y0))) for t in ts]
T.sort(key=lambda t:-v(t));des={};i=0;ac=0;fr=0
def corta(lst,k):
    global i,ac,fr
    ac+=C[k][4]/C['es'][4]*tot;j=i
    while j<len(lst) and fr+lst[j][2]/2<ac: fr+=lst[j][2];j+=1
    des[k]=lst[i:j];i=j
for k in CF['orden1']:corta(T,k)
T=T[:i]+sorted(T[i:],key=u)
for k in CF['orden2']:corta(T,k)
out={'E':E,'anc':[AX,AY],'s':s*E,'es':[[aM(*p) for p in r] for r in F['es']],'p':{},'t':{},'km':{k:c[4] for k,c in C.items()},'real':CF['real'],'C':CF['C'],'rect':CF['rect'],'casa':casa,'lejos':lej,'conv':conv}
for k in('uy','pt','cu','ch','be','cr'):
    D=des[k];x0,y0,x1,y1=[f(p[z] for r in F[k] for p in r) for f,z in((min,0),(min,1),(max,0),(max,1))]
    qq=max(x1-x0,y1-y0)/350;mm=mask(F[k],380,380,-x0,-y0,qq);b,a=np.nonzero(mm);O_=hexes((a+.5)*qq+x0,(b+.5)*qq+y0,qq);O_.sort(key=lambda t:-t[2]);n=len(D)
    if n==0: print('SIN PIEZAS',k);out['t'][k]=[];
    O_=O_[:n] if len(O_)>=n else O_+[O_[z%len(O_)] for z in range(n-len(O_))]
    BD=bandera(k,max(map(u,D))-min(map(u,D))+s,max(map(v,D))-min(map(v,D))+s);BO=bandera(k,x1-x0,y1-y0);co=[color(BD,*r) for r in (rangos_caja if BAN[real[k]]['d'] or k in CF.get('caja',()) else rangos)(D,u,v)];cs=[color(BO,*r) for r in rangos_caja(O_,lambda t:t[0],lambda t:t[1])]
    libres=list(range(n));par=[None]*n
    for z in range(n):
        c=[l for l in libres if cs[l]==co[z]]
        if c:par[z]=c[0];libres.remove(c[0])
    for z in range(n):
        if par[z] is None:par[z]=libres.pop()
    ps=pos.get(k,(0,0,0));wt=sum(d[2] for d in D) or 1
    out['t'][k]=[[round(O_[par[z]][0]*E,1),round(O_[par[z]][1]*E,1),*aM(D[z][0],D[z][1]),co[z]] for z in range(n)]
    cen=aM(sum(d[0]*d[2] for d in D)/wt,sum(d[1]*d[2] for d in D)/wt) if n else aM(0,0)
    out['p'][k]={'r':[[[round(h[0],1),round(h[1],1),round(x*E,1),round(y*E,1)] for h,(x,y) in zip(hr,r)] for hr,r in zip(H[k],F[k])],'pos':[*aM(ps[0],ps[1]),ps[2]],'cen':cen,'caja':[round(z*E,1) for z in(x0,y0,x1,y1)]}
    print(k,CF['real'][k],n,'piezas; área %',round(100*wt/tot,1),'centro',[round(cen[0]-AX),round(cen[1]-AY)],'caja',out['p'][k]['caja'],'pos',[round(out['p'][k]['pos'][0]-AX),round(out['p'][k]['pos'][1]-AY)])
out['libre']=[aM(t[0],t[1]) for t in T[i:]];print('libres',len(T)-i,'anc',AX,AY,'E',E,'R hex px',s*E)
json.dump(out,open(f'{raiz}/src/shorts/{SN}_geo.json','w',encoding='utf-8'),separators=(',',':'))
im=Image.new('RGB',(1000,900),'#7ab');d=ImageDraw.Draw(im);f=1.1 if E*9000<2000 else 1.1
t_=lambda x,y:((x-AX)*f+480,(y-AY)*f+420)
for k in out['t']:
    for _,_,x,y,c in out['t'][k]:
        x,y=t_(x,y);r=s*E*f;d.polygon([(x+r*math.sin(z*math.pi/3),y-r*math.cos(z*math.pi/3)) for z in range(6)],fill=c,outline='#555')
for r in out['es']:d.line([t_(*p) for p in r]+[t_(*r[0])],fill='white',width=3)
for k in CF['orden1']:
    x,y,g=out['p'][k]['pos']
    for r in gira([[(q[2],q[3]) for q in r] for r in out['p'][k]['r']],math.radians(g)):d.line([t_(x+a,y+b) for a,b in r]+[t_(x+r[0][0],y+r[0][1])],fill='black',width=3)
im.save(sys.argv[3])
