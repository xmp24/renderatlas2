# Recorta Blue Marble (A1,B1,C1 a mitad de resolución) a lon -130..20, lat 5..62 y lo pasa a Mercator.
import numpy as np, math, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
LON0,LON1,LAT0,LAT1=-130,20,5,62
PPD=60  # px por grado tras draft 1/2
cols=[]
for t,l0 in [('A1',-180),('B1',-90),('C1',0)]:
    im=Image.open(f'world.topo.bathy.200408.3x21600x21600.{t}.jpg'); im.draft('RGB',(10800,10800)); im=im.convert('RGB')
    a=np.asarray(im)  # lat 90..0
    x0=max(0,int((LON0-l0)*PPD)); x1=min(a.shape[1],int((LON1-l0)*PPD))
    if x1>x0: cols.append(a[:,x0:x1])
    del a,im
eq=np.concatenate(cols,axis=1)   # rows lat 90..0
W=eq.shape[1]
my=lambda la: math.log(math.tan(math.pi/4+math.radians(la)/2))
y0,y1=my(LAT1),my(LAT0)
H=int(round(W*(y0-y1)/math.radians(LON1-LON0)))
out=np.zeros((H,W,3),np.uint8)
for r in range(H):
    m=y0-(r+0.5)/H*(y0-y1); la=math.degrees(2*math.atan(math.exp(m))-math.pi/2)
    out[r]=eq[min(eq.shape[0]-1,int((90-la)*PPD))]
Image.fromarray(out).save('sat_merc.jpg',quality=88)
Image.fromarray(out).resize((W//3,H//3),Image.LANCZOS).save('sat_merc_small.jpg',quality=85)
print(W,H)
