# Mezcla: voces + fx suaves + canción (baja sola bajo las voces) sobre el vídeo ya renderizado (no re-renderiza imagen).
# La lanza kit.py video
import json,os,subprocess,sys,wave
SN=os.environ['SN']
import numpy as np
raiz,vid,sal=sys.argv[1:4];can=sys.argv[4] if len(sys.argv)>4 else None;db=float(sys.argv[5]) if len(sys.argv)>5 else -13
hueco=float(sys.argv[6]) if len(sys.argv)>6 else 6 # dB que sube en los huecos sin voz
SR=44100
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
g=json.load(open(f'{raiz}/src/shorts/{SN}.json',encoding='utf-8'));D=json.load(open(f'{raiz}/src/shorts/{SN}_dur.json',encoding='utf-8'))
t=0;T=[]
for m in g['msgs']: t+=m['antes'];T.append((m['id'],t,t+D[m['id']]));t+=D[m['id']]+.06
N=int(np.ceil((t-.06+.5)*30)/30*SR);voz=np.zeros((N,2));rms=lambda x:np.sqrt((x**2).mean()+1e-12)
act=np.zeros(N)
for i,a,b in T:
    w=lee(f'{raiz}/public/shorts/{SN}/{i}.wav');p=int(round(a*30)/30*SR);n=min(len(w),N-p);voz[p:p+n]+=w[:n];act[max(0,p-int(.06*SR)):p+n+int(.1*SR)]=1
fx=lee(f'{raiz}/public/shorts/{SN}/fx.wav');fx=np.pad(fx,((0,max(0,N-len(fx))),(0,0)))[:N]
mix=voz+fx
if can:
    c=lee(can);c=np.pad(c,((0,max(0,N-len(c))),(0,0)))[:N];vr=max(rms(voz[act>0]),.06);c*=vr*10**(db/20)/rms(c)
    k=int(.12*SR);q=np.cumsum(np.pad(act,(k,k),mode='edge'));s=((q[2*k:]-q[:-2*k])/(2*k))[:N];s=np.pad(s,(0,N-len(s)),mode='edge')
    c*=(10**((hueco*(1-s))/20))[:,None] # +6 dB en los huecos sin voz: ahí engancha
    mix+=c
f=int(.04*SR);mix[-f:]*=np.linspace(1,0,f)[:,None];mx=np.abs(mix).max();mix*=min(1.,.89/mx)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-i',vid,'-f','f32le','-ar',str(SR),'-ac','2','-i','-','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',sal],stdin=subprocess.PIPE)
p.communicate(mix.astype(np.float32).tobytes());print('ok',round(N/SR,2),'pico',round(mx,2),'rc',p.returncode)
