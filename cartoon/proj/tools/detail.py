import cv2, numpy as np, sys, json
out={}
for v in sys.argv[1:]:
    cap=cv2.VideoCapture(f"src/{v}.mp4"); W,H=304,540; i=0; L=[];E=[];T=[];D=[];Sh=[]
    m=np.ones((H,W),bool); m[int(H*.62):int(H*.78)]=False
    while True:
        ok,fr=cap.read()
        if not ok: break
        if i%3==0:
            f=cv2.resize(fr,(W,H),interpolation=cv2.INTER_AREA); g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.float32)
            lap=cv2.Laplacian(g,cv2.CV_32F); L.append(float(lap[m].var()))
            e=cv2.Canny(g.astype(np.uint8),60,140)>0; E.append(float(e[m].mean()))
            # texture energy: local std in 5x5 minus big edges (fine texture)
            mu=cv2.blur(g,(5,5)); sd=np.sqrt(np.maximum(cv2.blur(g*g,(5,5))-mu*mu,0)); T.append(float(np.median(sd[m])))
            # depth/haze proxy: luma std of top third vs bottom third
            hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); 
            # shadow share: fraction of pixels darker than 0.2
            Sh.append(float((g[m]<0.2*255).mean()))
        i+=1
    r=dict(lapvar=np.median(L),edge=np.median(E),tex=np.median(T),shadow=np.median(Sh))
    out[v]=r; print(v, {k:round(x,4) for k,x in r.items()})
