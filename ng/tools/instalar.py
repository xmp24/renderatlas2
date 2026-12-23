# uso: instalar113.py N -> frases a public/shorts/sN (atempo para ~31 s), ASR Cartesia por frase (subtítulos y control)
import json,sys,subprocess,os,re,difflib
from pathlib import Path
sys.path.insert(0,'/home/claude/ng117/tools')
from alinea import pal as pal_de
N=sys.argv[1];W=Path('/home/claude/ng117');L=W/'lines';os.chdir(W/'sp')
d=json.load(open(f'src/shorts/s{N}.json'));K=open(os.path.expanduser('~/.atlas/cartesia_key')).read().strip()
dur0={m['id']:float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',L/f"{N}_{m['id']}.wav"],capture_output=True,text=True).stdout) for m in d['msgs']}
ant=sum(m['antes'] for m in d['msgs'])+0.06*(len(d['msgs'])-1)+0.5
OBJ=float(os.environ.get('OBJ','31.5'));TEMPO=min(1.32,max(1.0,sum(dur0.values())/(OBJ-ant)))
if os.environ.get('TEMPO'): TEMPO=float(os.environ['TEMPO'])
pal={};dur={};norm=lambda s: re.sub(r"[^a-z0-9' ]",' ',s.lower().replace('…',' ')).split();malas=[]
for m in d['msgs']:
    i=m['id'];o=Path(f'voces_originales/s{N}/{i}.wav');o.parent.mkdir(parents=True,exist_ok=True);subprocess.run(['cp',L/f'{N}_{i}.wav',o],check=True);o.with_suffix('.txt').write_text(m['voz'],'utf-8')
    w=Path(f'public/shorts/s{N}/{i}.wav');w.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',o,'-af',f'silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-42dB:stop_silence=0.12,atempo={TEMPO:.4f}','-ar','44100','-ac','1',w],check=True)
    dur[i]=round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',w],capture_output=True,text=True).stdout),3)
    r=json.loads(subprocess.run(['curl','-s','https://api.cartesia.ai/stt','-H',f'X-API-Key: {K}','-H','Cartesia-Version: 2025-04-16','-F',f'file=@{w}','--form-string','model=ink-whisper','--form-string','language=en','--form-string','timestamp_granularities[]=word'],capture_output=True,text=True).stdout)
    pal[i]=pal_de(m['texto'],r.get('words',[]),dur[i])
    q=difflib.SequenceMatcher(None,norm(m['voz'].split('] ',1)[1]),norm(r.get('text',''))).ratio()
    if q<0.75: malas.append(i)
    print(('⚠ ' if q<0.75 else '  ')+i,dur[i],f'{q:.2f}','|',r.get('text'),'| esperado:',m['texto'])
json.dump(dur,open(f'src/shorts/s{N}_dur.json','w'),indent=1);json.dump(pal,open(f'src/shorts/s{N}_pal.json','w'),indent=1,ensure_ascii=False)
print(f'S{N} TEMPO {TEMPO:.3f} TOTAL',round(sum(m['antes']+dur[m['id']]+.06 for m in d['msgs'])-.06+.5,2),'MALAS',malas)
