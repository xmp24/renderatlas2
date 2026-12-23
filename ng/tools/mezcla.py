# mezcla113.py N FRAMES -> /home/claude/ng117/mix/sN.wav : voces + efectos suaves + música CC0 (FreePD) con ducking
# Música audible: 15,5 dB por debajo de la voz mientras hablan, ducking -4,5 dB; master -14 LUFS, TP <= -1.5
import json,os,sys,subprocess,numpy as np,pyloudnorm as pyln
N=sys.argv[1];FR=int(sys.argv[2]);W='/home/claude/ng117';SP=W+'/sp';SR=48000;SN=f's{N}';DUB=os.environ.get('DUB','');LIM=os.environ.get('LIM','0.76')
sys.path.insert(0,W+'/plan')
import musica;MUS,OFF=musica.de(int(N))
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
cfg=json.load(open(f'{SP}/src/shorts/{SN}_cfg.json'));fx_py=cfg.get('fx','audio_cabe.py')
subprocess.run([f'{SP}/.venv/bin/python',f'{SP}/herramientas/{fx_py}',SP],env={**os.environ,'SN':SN,'SOLO_FX':'1'},check=True,capture_output=True)
g=json.load(open(f'{SP}/src/shorts/{SN}.json'));D=json.load(open(f'{SP}/src/shorts/{SN}_dur.json'))
L=int(FR/60*SR);voz=np.zeros((L,2));act=np.zeros(L);t=0
for m in g['msgs']:
    t+=m['antes'];w=lee(f'{W}/dub/{SN}/{m["id"]}.wav' if DUB else f'{SP}/public/shorts/{SN}/{m["id"]}.wav');p=int(round(t*60)/60*SR);n=min(len(w),L-p)
    if n>0: voz[p:p+n]+=w[:n];act[max(0,p-int(.05*SR)):p+n+int(.08*SR)]=1
    t+=D[m['id']]+.06
fx=lee(f'{SP}/public/shorts/{SN}/fx.wav');fx=np.pad(fx,((0,max(0,L-len(fx))),(0,0)))[:L]
meter=pyln.Meter(SR)
lv=meter.integrated_loudness(voz)
lf=meter.integrated_loudness(fx) if np.abs(fx).max()>1e-5 else -99
if lf>-90: fx*=10**((lv-13-lf)/20)  # efectos ~13 dB por debajo de la voz
pk=np.abs(fx).max(); 
if pk>0.25: fx*=0.25/pk               # y sin picos fuertes
mu=lee(f'/mnt/user-data/outputs/music_lib/freepd/{MUS}.mp3')
off=int(OFF*SR);mu=mu[off:]
while len(mu)<L: mu=np.concatenate([mu,mu])
mu=mu[:L].copy();fo=int(.35*SR);mu[-fo:]*=np.linspace(1,0,fo)[:,None]
# envolvente de ducking suave (-4,5 dB con voz)
k=int(.12*SR);c=np.cumsum(np.pad(act,(k,k),mode='edge'));s=((c[2*k:]-c[:-2*k])/(2*k))[:L];s=np.pad(s,(0,L-len(s)),mode='edge')
duck=10**((-4.5*s)/20);mud=mu*duck[:,None]
def master(gm):
    mix=voz+fx+mud*gm;l=meter.integrated_loudness(mix);G=10**((-14-l)/20);return mix*G,G
hab=act>0;gm=10**((meter.integrated_loudness(voz[hab])-15.5-meter.integrated_loudness(mud[hab]))/20)
mix,G=master(gm)
os.makedirs(W+'/mix',exist_ok=True);raw=f'{W}/mix/{SN}{DUB}_pre.wav';out=f'{W}/mix/{SN}{"_"+DUB if DUB else ""}.wav'
import soundfile as sf
sf.write(raw,mix.astype(np.float32),SR,subtype='FLOAT')
# limitador de pico verdadero (sobremuestreo x4) y ajuste fino a -14 LUFS
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',f'aresample=192000,alimiter=limit={LIM}:attack=3:release=60:level=false,aresample=48000','-c:a','pcm_f32le',out],check=True)
def mide(f):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    import re;return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',r)[-1])
I,P=mide(out)
if abs(I+14)>0.2:
    gg=-14-I;subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',f'volume={gg}dB,aresample=192000,alimiter=limit={LIM}:attack=3:release=60:level=false,aresample=48000','-c:a','pcm_f32le',out],check=True);I,P=mide(out)
lm=meter.integrated_loudness(mud*gm*G)
os.remove(raw)
print(json.dumps({'short':N,'music':MUS,'I':I,'TP':P,'music_lufs':round(lm,1),'fx_lufs':round(meter.integrated_loudness(fx*G),1) if lf>-90 else None,'voice_lufs':round(meter.integrated_loudness(voz*G),1),'musica_vs_voz':round(meter.integrated_loudness(mud[hab]*gm)-meter.integrated_loudness(voz[hab]),1),'dur':round(L/SR,3)}))
