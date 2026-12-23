# descarga las 9 tomas (una por short) y las corta en frases con las marcas de palabra de ElevenLabs + mínimo de energía
import json,subprocess,re,os,sys,numpy as np
F=sys.argv[1];W='/home/claude/ng117'
P=json.load(open(sys.argv[2] if len(sys.argv)>2 else f'{W}/data/tomas_en.json'));d=json.load(open(F))
byp={v['prompt'].strip():k for k,v in P.items() if not k.startswith('_')}
norm=lambda s: re.sub(r"[^a-z0-9' ]",' ',s.lower().replace('…',' ').replace('’',"'")).split()
SR=44100;os.makedirs(f'{W}/takes',exist_ok=True);os.makedirs(f'{W}/lines',exist_ok=True)
for m in d['media']:
    if m['prompt'].strip() not in byp: print('fuera de plan',m['prompt'][:50]);continue
    k=byp[m['prompt'].strip()];f=f'{W}/takes/{k}.mp3'
    if not os.path.exists(f): subprocess.run(['curl','-s','-L','-o',f,m['url']],check=True)
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    ws=[];dentro=False
    for w in m['words']:
        if w['type']!='word': continue
        t=w['text']
        if t.startswith('['): dentro=True
        if not dentro and norm(t): ws.append((norm(t),w['start'],w['end']))
        if dentro and t.endswith(']'): dentro=False
    toks=[(t,s,e) for (tt,s,e) in ws for t in tt]
    txt=P[k].get('txt') or {x['id']:x['voz'].split('] ',1)[1] for x in json.load(open(f'{W}/sp/src/shorts/s{k}.json'))['msgs']}
    L=P[k]['lines'];cnt=[len(norm(txt[l])) for l in L]
    if len(toks)!=sum(cnt): print('AVISO',k,'tokens',len(toks),'esperados',sum(cnt))
    pos=0;bounds=[]
    for c in cnt: bounds.append((toks[min(pos,len(toks)-1)][1],toks[min(pos+c,len(toks))-1][2]));pos+=c
    hop=441;e=np.array([np.sqrt(np.mean(a[q:q+hop]**2)+1e-12) for q in range(0,len(a),hop)])
    cuts=[0]
    for i in range(len(L)-1):
        t0,t1=bounds[i][1],bounds[i+1][0]
        if t1<=t0: t1=t0+0.05
        i0,i1=int(t0*100),max(int(t0*100)+1,int(t1*100));j=i0+int(np.argmin(e[i0:i1]));cuts.append(j*hop)
    cuts.append(len(a))
    for i,l in enumerate(L):
        seg=a[cuts[i]:cuts[i+1]]
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5','-ar',str(SR),f'{W}/lines/{k}_{l}.wav'],input=seg.tobytes(),check=True)
    print(k,'ok',m['duration_secs'],len(L))
