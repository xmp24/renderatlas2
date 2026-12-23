# parche.py salida.jpg X Y W : recorte del mapa Mercator de los agujeros con más detalle (x1.4)
import sys
SAL_,X0,Y0,W0=sys.argv[1],*map(float,sys.argv[2:5])
src=open('herramientas/mapa_laea.py').read();src=src[:src.index('K,O0,A0,X0,X1,Y0,Y1')]
import math;sys.argv=['x','datos/paises_mapa.json','/tmp','/tmp'];exec(src)
P0=list(P);PP=[]
for d in(-360,0,360):
    for c in P0: PP.append({'n':c['n'],'p':[[[[x+d,y] for x,y in r] for r in pol] for pol in c['p']]})
P[:]=PP
q=1/1.4;W=H=int(W0/q);K0=28.;m66=math.degrees(math.log(math.tan(math.pi/4+math.radians(66)/2)))
ii,jj=np.meshgrid((np.arange(W//8)+.5)*8,(np.arange(H//8)+.5)*8)
LON=((X0+ii*q)/K0-132);MD=m66-(Y0+jj*q)/K0;LAT=np.degrees(2*np.arctan(np.exp(np.radians(MD)))-np.pi/2).astype(np.float32);LON=((LON+180)%360-180).astype(np.float32)
def pr(o,a):
    a=max(-85,min(85,a));return ((o+132)*K0-X0)/q,((m66-math.degrees(math.log(math.tan(math.pi/4+math.radians(a)/2))))*K0-Y0)/q
hacer(W,H,pr,LON,LAT,K0/q).save(SAL_,quality=88)
