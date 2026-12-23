# dub.py RESULT... : descarga las tomas de doblaje, las corta por frases (por letras, sirve para japonés), las encaja en los tiempos del vídeo y pasa ASR
import json,sys,subprocess,os,re,difflib,unicodedata,numpy as np
W='/home/claude/ng117';SR=44100;P=json.load(open(W+'/data/tomas_dub.json'));K=open(os.path.expanduser('~/.atlas/cartesia_key')).read().strip()
let=lambda s:[c for c in unicodedata.normalize('NFC',s).lower() if c.isalnum()]
byp={v['prompt'].strip():k for k,v in P.items()};solo=os.environ.get('SOLO','').split()
def dur(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
for F in sys.argv[1:]:
  for m in json.load(open(F))['media']:
    k=byp.get(m['prompt'].strip())
    if not k or (solo and k not in solo): continue
    f=f'{W}/takes/{k}.mp3'
    if not os.path.exists(f): subprocess.run(['curl','-s','-L','-o',f,m['url']],check=True)
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    C=[];d=False
    if not m.get('words'):
        # sin marcas: los N-1 silencios más largos separan las frases
        ln=P[k]['lines'];tx=P[k]['txt'];e=np.array([np.sqrt(np.mean(a[q:q+441]**2)+1e-12) for q in range(0,len(a),441)]);z=e<10**(-40/20);R=[];q=0
        while q<len(z):
            if z[q]:
                r_=q
                while r_<len(z) and z[r_]: r_+=1
                if q>5 and r_<len(z)-3: R.append((r_-q,q,r_))
                q=r_
            else: q+=1
        R=sorted(sorted(R,reverse=True)[:len(ln)-1],key=lambda x:x[1]);print(k,'silencios',[round(x[0]/100,2) for x in R]);cut=[0]+[int((x[1]+x[2])/2)*441 for x in R]+[len(a)]
        m['words']=[]
    else: cut=None
    for w in m['words']:
        t=w['text']
        if w['type']!='word' and not d and not t.startswith('['): continue
        lim=''
        for c in t:
            if c=='[': d=True
            if not d: lim+=c
            if c==']': d=False
        L=let(lim)
        for i,c in enumerate(L): C.append((c,w['start']+(w['end']-w['start'])*i/len(L),w['start']+(w['end']-w['start'])*(i+1)/len(L)))
    ln=P[k]['lines'];tx=P[k]['txt'];n=[len(let(tx[i])) for i in ln]
    if cut is None and len(C)!=sum(n): print('AVISO',k,'letras',len(C),'esperadas',sum(n))
    p=0;B=[]
    cut0=cut
    for c in (n if cut0 is None else []): B.append((C[min(p,len(C)-1)][1],C[min(p+c,len(C))-1][2]));p+=c
    e=np.array([np.sqrt(np.mean(a[q:q+441]**2)+1e-12) for q in range(0,len(a),441)]);cut=[0] if cut0 is None else cut0
    for i in range(len(ln)-1) if cut0 is None else []:
        i0=int(B[i][1]*100);i1=max(i0+1,int(max(B[i+1][0],B[i][1]+.05)*100));cut.append((i0+int(np.argmin(e[i0:i1])))*441)
    if cut0 is None: cut.append(len(a))
    N=k[1:];l=P[k]['lang'];S=f'{W}/sp/src/shorts/s{N}';ms=json.load(open(S+'.json'))['msgs'];D=json.load(open(S+'_dur.json'));t=0;st={}
    for x in ms: t+=x['antes'];st[x['id']]=t;t+=D[x['id']]+.06
    tot=t-.06+.5;os.makedirs(f'{W}/dub/s{N}',exist_ok=True)
    for i,q in enumerate(ln):
        o=f'{W}/dub/s{N}/{q}.wav';tmp=o+'.t.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=stop_periods=-1:stop_duration=0.22:stop_threshold=-42dB:stop_silence=0.1,loudnorm=I=-16:TP=-1.5','-ar',str(SR),tmp],input=a[cut[i]:cut[i+1]].tobytes(),check=True)
        hueco=(st[ln[i+1]]-.05 if i<len(ln)-1 else tot-.12)-st[q];d0=dur(tmp);r=max(1.0,d0/min(hueco,max(D[q]*1.12,.9 if hueco>.9 else hueco)));r=min(r,1.34);r2=max(r,d0/hueco)
        subprocess.run(['ffmpeg','-v','error','-y','-i',tmp,'-af',f'atempo={r2:.4f}','-ar',str(SR),'-ac','1',o],check=True);os.remove(tmp)
        x=json.loads(subprocess.run(['curl','-s','https://api.cartesia.ai/stt','-H',f'X-API-Key: {K}','-H','Cartesia-Version: 2025-04-16','-F',f'file=@{o}','--form-string','model=ink-whisper','--form-string',f'language={l}'],capture_output=True,text=True).stdout)
        s=difflib.SequenceMatcher(None,let(tx[q]),let(x.get('text',''))).ratio()
        print(('⚠ ' if s<.8 else '  ')+('⏩' if r2>1.36 else ''),k,l,q,f'x{r2:.2f} {s:.2f} |',x.get('text'),'|',tx[q],flush=True)
