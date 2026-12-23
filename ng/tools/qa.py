# qa113.py N -> QA del mp4 final: fotogramas, negros, congelados, fluidez 60 fps (movimiento por fotograma), audio, hoja
import sys,json,subprocess,re,numpy as np
N=sys.argv[1];W='/home/claude/ng117';F=f'{W}/out/s{N}.mp4'
sys.path.insert(0,W+'/plan')
from orden import frames;FR=frames(int(N))
pr=json.loads(subprocess.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=codec_type,width,height,r_frame_rate,nb_read_packets,duration','-of','json',F],capture_output=True,text=True).stdout)
v=[s for s in pr['streams'] if s['codec_type']=='video'][0];a=[s for s in pr['streams'] if s['codec_type']=='audio'][0]
r={'frames':int(v['nb_read_packets']),'esperado':FR,'res':f"{v['width']}x{v['height']}",'fps':v['r_frame_rate'],'dur_v':float(v['duration']),'dur_a':float(a['duration'])}
w,h=96,170
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',F,'-vf',f'scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w).astype(np.float32)
m=x.mean((1,2));d=np.abs(np.diff(x,axis=0)).mean((1,2))
r['negros']=int((m<12).sum())
# congelado: tramos >=0.5 s con diferencia casi nula
z=d<0.05;run=0;mx=0
for q in z: run=run+1 if q else 0;mx=max(mx,run)
r['congelado_max_s']=round(mx/60,2)
# escalones: fotograma casi igual al anterior mientras los vecinos se mueven (duplicados tipo 30 fps)
med=np.array([np.median(d[max(0,i-3):i+4]) for i in range(len(d))])
dup=(d<0.25*med)&(med>0.6);r['duplicados']=int(dup.sum());r['dup_pct']=round(100*dup.mean(),2)
# patrón alterno (1 sí / 1 no) en zonas en movimiento
alt=np.abs(d[1:]-d[:-1])/(med[1:]+1e-3);r['alternancia_media']=round(float(np.median(alt[med[1:]>0.6])),3) if (med>0.6).any() else 0
r['mov_medio']=round(float(d.mean()),3)
# audio
lg=subprocess.run(['ffmpeg','-hide_banner','-i',F,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
r['LUFS']=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',lg)[-1]);r['TP']=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',lg)[-1])
# hoja
subprocess.run(['ffmpeg','-v','error','-y','-i',F,'-vf','fps=1,scale=180:-1,tile=12x3','-frames:v','1',f'{W}/out/s{N}_hoja.jpg'])
sys.path.insert(0,W+'/tools')
from ptscheck_total import mira
r['pts']=mira(F)
r['ok']=r['pts']['fuera_orden']==0 and r['pts']['paso_irregular']==0 and r['frames']==FR and r['negros']==0 and r['congelado_max_s']<0.5 and r['dup_pct']<2 and r['TP']<=-1.5 and abs(r['LUFS']+14)<0.6
print(json.dumps(r))
