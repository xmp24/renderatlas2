# Mapa físico ilustrado (relieve, biomas, océano) a partir de polígonos lon/lat. Salidas: region.jpg (Mercator) y mundo.png (equirect. para el globo)
# Áreas reales en todo el mapa. La lanza kit.py mapa. Argumentos: paises_mapa.json salida temporal px_por_km lon0 lat0 X0 X1 Y0 Y1 (km, Y hacia abajo)
import json,sys
import numpy as np
from PIL import Image,ImageDraw
class nd:
    @staticmethod
    def gaussian_filter(a,sig): # 3 cajas con sumas acumuladas ~ gaussiana (sin scipy)
        a=np.asarray(a,dtype=np.float32)
        if sig<1.2:
            k=np.exp(-.5*(np.arange(-3,4)/sig)**2);k/=k.sum()
            for ax in(0,1):
                p=np.pad(a,[(3,3) if i==ax else (0,0) for i in(0,1)],mode='edge')
                a=sum(w*(p[i:i+a.shape[0]] if ax==0 else p[:,i:i+a.shape[1]]) for i,w in enumerate(k)).astype(np.float32)
            return a
        r=max(1,int(round((np.sqrt(4*sig*sig+1)-1)/2)));n=2*r+1
        for _ in range(3):
            for ax in(0,1):
                p=np.pad(a,[(r+1,r) if i==ax else (0,0) for i in(0,1)],mode='edge').astype(np.float64)
                c=np.cumsum(p,axis=ax)
                a=((c[n:]-c[:-n]) if ax==0 else (c[:,n:]-c[:,:-n])).astype(np.float32)/n
        return a
P=json.load(open(sys.argv[1],encoding='utf-8'))
for c in P: # anillos que cruzan el antimeridiano
    for pol in c['p']:
        for r in pol:
            if max(a for a,_ in r)>150 and min(a for a,_ in r)<-150 and c['n']!='Antarctica':
                for q in r:
                    if q[0]<0:q[0]+=360
P=P;OUT=sys.argv[2];TMP=sys.argv[3]
rng=np.random.default_rng(7)
CORD=[ # (altura, ancho en grados, puntos)
(1.0,2.3,[(-73,9),(-76,4),(-78,-1),(-79,-7),(-75,-12),(-70,-16),(-67.5,-21),(-69,-28),(-70,-34),(-71.5,-42),(-73,-50)]),
(.75,2,[(-64,-19),(-66,-22)]),(.75,3.2,[(-122,52),(-115,48),(-110,44),(-107,39),(-106,35)]),(.6,1.6,[(-121,49),(-121,44),(-119,37),(-117,33)]),
(.55,2,[(-108,29),(-105,24),(-100,19),(-96,17),(-91,15),(-85,11)]),(.3,1.7,[(-84,34),(-80,38),(-74,43),(-70,46)]),
(.85,1.3,[(6,45),(9,46.5),(13,47)]),(.6,1,[(-1.5,43),(2,42.5)]),(.35,1.3,[(-6,40.4),(-3,41)]),(.4,1.2,[(-3,37.2),(-2,38)]),(.7,1.5,[(-8,31),(-4,33),(3,36)]),
(.8,3,[(38,7),(39,10),(38.5,13)]),(.55,2,[(30,-3),(30,2),(36,-1),(37,-4),(35,-9)]),(.45,2.5,[(28,-30),(31,-26)]),(.3,4,[(-43,-20),(-47,-16),(-42,-12)]),(.3,3,[(-62,5),(-66,4)]),
(1.1,4,[(72,36),(80,31),(88,28.5),(96,29)]),(.7,6,[(82,34),(95,34)]),(.6,3,[(78,42),(88,45)]),(.5,1.2,[(59,52),(60,64)]),(.6,1.5,[(41,43),(47,42)]),(.6,2,[(44,37),(50,33),(55,29)]),
(.5,2,[(8,61),(15,66)]),(.5,2,[(31,38),(40,39)]),(.4,1.6,[(147,-37),(150,-30),(146,-19)]),(.5,1,[(137,36),(140,38)]),(.4,2.2,[(6,23),(9,24)]),(.4,1.8,[(17,20),(18,21)])]
BIO=[ # lon,lat,rx,ry,color
(-62,-5,15,10,(62,128,66)),(-52,-3,9,6,(70,134,68)),(20,0,12,7,(70,132,66)),(-8,6,8,3,(96,146,72)),(5,23,34,8.5,(228,199,141)),(28,23,14,9,(230,200,140)),(45,24,12,9,(226,194,136)),(58,32,9,6,(212,184,132)),
(-69.5,-23,2.6,7,(216,186,136)),(-110,32,8,6,(212,184,130)),(-68,-42,5,9,(196,180,128)),(20,-24,7,6,(212,182,126)),(133,-25,15,8,(220,170,112)),(100,42,16,5,(212,190,140)),(62,42,11,5,(208,190,138)),
(-60,-33,7,6,(164,186,102)),(-98,40,9,10,(170,186,104)),(-84,37,9,8,(112,156,82)),(-4,40,6,3.5,(188,184,112)),(10,50,16,6,(122,164,88)),(40,54,25,6,(130,166,92)),(-47,-14,7,8,(158,176,90)),(105,15,9,9,(88,146,74)),(78,20,8,9,(172,180,98)),
(30,-12,12,8,(160,174,90)),(33,9,12,4,(168,174,92)),(112,30,9,7,(120,160,84)),(115,0,12,7,(70,134,68))]
def ruido(h,w,esc,oct=5):
    out=np.zeros((h,w),np.float32);amp=1.;tot=0
    for o in range(oct):
        gh,gw=max(2,int(h/esc)+3),max(2,int(w/esc)+3)
        g=rng.random((gh,gw),dtype=np.float32)
        im=Image.fromarray(g).resize((int(gw*esc)+1,int(gh*esc)+1),Image.BICUBIC)
        out+=amp*np.asarray(im,dtype=np.float32)[:h,:w];tot+=amp;amp*=.52;esc=max(2,esc/2)
    return out/tot
def campo(lon,lat): # elevación base a baja resolución
    e=np.zeros(lon.shape,np.float32)
    for alt,an,pts in CORD:
        d=np.full(lon.shape,1e9,np.float32)
        for (x1,y1),(x2,y2) in zip(pts,pts[1:]):
            c=np.cos(np.radians((y1+y2)/2));ax,ay=(x2-x1)*c,y2-y1;px,py=(lon-x1)*c,lat-y1
            u=np.clip((px*ax+py*ay)/(ax*ax+ay*ay),0,1);d=np.minimum(d,np.hypot(px-u*ax,py-u*ay))
        e=np.maximum(e,alt*np.exp(-(d/an)**2))
    return e
def hacer(W,H,proj,LON,LAT,ppd):
    m=Image.new('L',(W,H),0);b=Image.new('L',(W,H),0);dm=ImageDraw.Draw(m);db=ImageDraw.Draw(b)
    for c in P:
        for pol in c['p']:
            for k,r in enumerate(pol):
                q=[proj(x,y) for x,y in r]
                xs=[None if v is None else 1 for v in q]
                if any(v is None for v in xs): continue
                dm.polygon(q,fill=0 if k else 255);db.line(q+[q[0]],fill=255,width=max(1,round(ppd/22)))
    M=np.asarray(m,dtype=np.float32)/255;B=np.asarray(b,dtype=np.float32)/255
    M=nd.gaussian_filter(M,.8)
    lo=campo(LON,LAT);bio=np.zeros(LON.shape+(3,),np.float32);ws=np.full(LON.shape,.16,np.float32)
    bio+=np.array((150,172,96),np.float32)*.16
    for x,y,rx,ry,c in BIO:
        g=np.exp(-(((LON-x)/rx)**2+((LAT-y)/ry)**2)**1.4);ws+=g;bio+=g[...,None]*np.array(c,np.float32)
    bio/=ws[...,None]
    fr=np.clip((LAT-58)/12,0,1)[...,None];bio=bio*(1-fr)+np.array((214,222,214),np.float32)*fr
    up=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((W,H),Image.BICUBIC),dtype=np.float32)
    E=up(lo);n1=ruido(H,W,ppd*2.4,6);n2=ruido(H,W,ppd*.9,5)
    rid=1-np.abs(2*n2-1)*2.2
    el=E*(.45+.75*np.clip(rid,0,1))+.10*n1+.035*n2
    gy,gx=np.gradient(nd.gaussian_filter(el,max(.6,ppd/30)));k=ppd*1.5
    sh=np.clip(1-(gx*k*.9+gy*k*.9),.52,1.45);del gx,gy
    out=np.zeros((H,W,3),np.uint8)
    nieve=np.clip((el-.86)/.16,0,1)
    cd=nd.gaussian_filter(M,ppd*.5);cd2=nd.gaussian_filter(M,ppd*2.6)
    for c in range(3):
        L=up(bio[...,c])*(.90+.2*n1);rock=(150,128,104)[c]
        L=L*(1-np.clip(E*1.0-.12,0,.62))+rock*np.clip(E*1.0-.12,0,.62)
        L=L*sh;L=L*(1-nieve)+250*nieve*np.clip(sh,.8,1.05)
        L*=1-.30*B
        s=(44,104,146)[c]+((132,196,206)[c]-(44,104,146)[c])*np.clip(cd*1.1+cd2*.55,0,1)
        s=s*(.95+.1*n1)
        s*=1-.28*np.clip(nd.gaussian_filter(M,ppd*.12)*1.6,0,1)*(1-M)*.5
        g=L*M+s*(1-M)+rng.normal(0,2.2,(H,W)).astype(np.float32)
        out[...,c]=np.clip(g,0,255)
    return Image.fromarray(out)
K,O0,A0,X0,X1,Y0,Y1=[float(v) for v in sys.argv[4:11]]
W=int((X1-X0)*K);H=int((Y1-Y0)*K);RT=6371.;q=8;f0=np.radians(A0)
xx,yy=np.meshgrid(X0+(np.arange(W//q)+.5)*q/K,-(Y0+(np.arange(H//q)+.5)*q/K))
r=np.maximum(np.hypot(xx,yy),1e-6);c=2*np.arcsin(np.clip(r/(2*RT),0,1))
LAT=np.degrees(np.arcsin(np.clip(np.cos(c)*np.sin(f0)+yy*np.sin(c)*np.cos(f0)/r,-1,1))).astype(np.float32)
LON=(O0+np.degrees(np.arctan2(xx*np.sin(c),r*np.cos(f0)*np.cos(c)-yy*np.sin(f0)*np.sin(c)))).astype(np.float32);LON=(LON+180)%360-180
import math
def pr(o,a):
    l,f=math.radians(o-O0),math.radians(max(-89.9,min(89.9,a)));d=1+math.sin(f0)*math.sin(f)+math.cos(f0)*math.cos(f)*math.cos(l)
    if d<.12: return None
    k=math.sqrt(2/d)*RT;return (k*math.cos(f)*math.sin(l)-X0)*K,(-k*(math.cos(f0)*math.sin(f)-math.sin(f0)*math.cos(f)*math.cos(l))-Y0)*K
im=hacer(W,H,pr,LON,LAT,K*111);im.save(OUT+'/region.jpg',quality=88);print(W,H)
im.resize((W//5,H//5),Image.LANCZOS).save(TMP+'/region_mini.jpg',quality=88)
