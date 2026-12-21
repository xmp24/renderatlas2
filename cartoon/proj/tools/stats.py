import json,numpy as np,sys
for v in sys.argv[1:]:
    R=json.load(open(f"{v}_measure.json"))[1:]
    nt=np.array([r["nt"] for r in R]); ok=nt>40
    sp=np.hypot([r["dx"] for r in R],[r["dy"] for r in R])[ok]*1080/608
    sc=np.abs(np.log([r["scale"] for r in R]))[ok]
    rot=np.abs([r["rot"] for r in R])[ok]
    print(v,"tracked frames",ok.sum(),"/",len(R))
    print("  speed px/f @1080w pct10/25/50/75/90/97/99:",np.percentile(sp,[10,25,50,75,90,97,99]).round(2))
    print("  frac frames speed<0.3:",(sp<0.3).mean().round(3)," >5:",(sp>5).mean().round(3)," >15:",(sp>15).mean().round(3))
    print("  zoom |dlog s| pct50/75/90/99:",np.percentile(sc,[50,75,90,99]).round(5))
    print("  rot deg/f pct50/90/99:",np.percentile(rot,[50,90,99]).round(3))
    L=np.array([r["luma"] for r in R]);S=np.array([r["sat"] for r in R])
    print("  luma mean %.3f p10 %.3f p90 %.3f | sat mean %.3f p10 %.3f p90 %.3f"%(L.mean(),*np.percentile(L,[10,90]),S.mean(),*np.percentile(S,[10,90])))
    print("  black p5 median %.3f  white p95 median %.3f lstd %.3f"%(np.median([r['p5'] for r in R]),np.median([r['p95'] for r in R]),np.median([r['lstd'] for r in R])))
    # smoothness: frame-to-frame change in velocity (jerk)
    dx=np.array([r["dx"] for r in R]);dy=np.array([r["dy"] for r in R])
    acc=np.hypot(np.diff(dx),np.diff(dy))[ok[1:]&ok[:-1]]*1080/608
    print("  accel px/f^2 pct50/90/99:",np.percentile(acc,[50,90,99]).round(2))
