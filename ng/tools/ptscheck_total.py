# como ptscheck.py pero del vídeo ENTERO (el original lee desde el segundo 60 y en un short no mira nada)
import subprocess,sys,json
def mira(v,total=None):
    q=lambda k,e:[l.split(',') for l in subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries',e,'-of','csv=p=0',v],capture_output=True,text=True).stdout.split()]
    f=[float(a[0]) for a in q(0,'frame=pts_time') if a[0] not in('','N/A')];p=[round(x*60) for x in f];pk=q(0,'packet=pts,dts')
    P=sorted(int(a[0]) for a in pk)
    return dict(leidos=len(p),fuera_orden=sum(b-a!=1 for a,b in zip(p,p[1:])),paso_irregular=sum(b-a!=256 for a,b in zip(P,P[1:])),pts_eq_dts=sum(a[0]==a[1] for a in pk),con_B=any(a[0]!=a[1] for a in pk))
if __name__=='__main__':
    for v in sys.argv[1:]: print(v.split('/')[-1],json.dumps(mira(v)))
