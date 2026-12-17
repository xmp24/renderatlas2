# Mapa base Mercator lon -130..20, lat 5..62, 9000 px de ancho. 1) NASA GIBS (Blue Marble)  2) Natural Earth I
import math, io, sys, subprocess, os, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
W=9000; LON0,LON1,LAT0,LAT1=-130,20,5,62; R=6378137.0
my=lambda la: math.log(math.tan(math.pi/4+math.radians(la)/2))
H=int(round(W*(my(LAT1)-my(LAT0))/math.radians(LON1-LON0)))
def get(url,out):
    r=subprocess.run(['curl','-sSL','--retry','3','--max-time','300','-o',out,url]); return r.returncode==0 and os.path.exists(out) and os.path.getsize(out)>10000
def gibs(layer):
    nx,ny=6,3; img=Image.new('RGB',(W,H))
    for j in range(ny):
        for i in range(nx):
            x0=i*W//nx; x1=(i+1)*W//nx; y0=j*H//ny; y1=(j+1)*H//ny
            lo0=LON0+(LON1-LON0)*x0/W; lo1=LON0+(LON1-LON0)*x1/W
            m0=my(LAT1)-(my(LAT1)-my(LAT0))*y1/H; m1=my(LAT1)-(my(LAT1)-my(LAT0))*y0/H
            bb=f'{R*math.radians(lo0)},{R*m0},{R*math.radians(lo1)},{R*m1}'
            u=f'https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS={layer}&CRS=EPSG:3857&BBOX={bb}&WIDTH={x1-x0}&HEIGHT={y1-y0}&FORMAT=image/jpeg&STYLES='
            if not get(u,'t.jpg'): return None
            try: t=Image.open('t.jpg').convert('RGB')
            except Exception: print(open('t.jpg','rb').read()[:300]); return None
            img.paste(t,(x0,y0)); print('tile',i,j,t.size,flush=True)
    return img
def ne1():
    for u in ['https://naciscdn.org/naturalearth/10m/raster/NE1_HR_LC_SR_W_DR.zip','https://naturalearth.s3.amazonaws.com/10m_raster/NE1_HR_LC_SR_W_DR.zip']:
        if get(u,'ne1.zip'): break
    else: return None
    subprocess.run(['unzip','-o','-q','ne1.zip']); f=[x for x in os.listdir('.') if x.endswith('.tif')][0]
    a=np.asarray(Image.open(f).convert('RGB')); PPD=a.shape[1]/360
    xs=((np.arange(W)/W*(LON1-LON0)+LON0+180)*PPD).astype(int)
    out=np.zeros((H,W,3),np.uint8)
    for r in range(H):
        m=my(LAT1)-(r+0.5)/H*(my(LAT1)-my(LAT0)); la=math.degrees(2*math.atan(math.exp(m))-math.pi/2)
        out[r]=a[min(a.shape[0]-1,int((90-la)*PPD)),xs]
    return Image.fromarray(out)
for name,fn in [('gibs',lambda: gibs('BlueMarble_ShadedRelief_Bathymetry')),('ne1',ne1)]:
    print('try',name,flush=True); im=fn()
    if im is not None:
        im.save('sat_merc.jpg',quality=88); im.resize((W//3,H//3),Image.LANCZOS).save('sat_merc_small.jpg',quality=85); open('source.txt','w').write(name); print('OK',name,im.size); sys.exit(0)
sys.exit(1)
