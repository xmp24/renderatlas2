# Cartesia TTS. mode=samples: lista voces de narrador americano y genera muestras de ~5 s
#               mode=full VOICE_ID: narración completa por frases con tiempos de palabra (SSE)
import os, sys, json, base64, urllib.request, struct, wave
KEY=os.environ['CARTESIA_API_KEY']; VER='2025-04-16'; MODEL=os.environ.get('MODEL','sonic-2')
H={'X-API-Key':KEY,'Cartesia-Version':VER,'Content-Type':'application/json'}
def req(path,body=None,method='GET'):
    r=urllib.request.Request('https://api.cartesia.ai'+path,data=json.dumps(body).encode() if body else None,headers=H,method=method)
    return urllib.request.urlopen(r,timeout=180)
def tts(text,vid,out,speed=None):
    body={'model_id':MODEL,'transcript':text,'voice':{'mode':'id','id':vid},'language':'en','add_timestamps':True,
          'output_format':{'container':'raw','encoding':'pcm_s16le','sample_rate':44100}}
    if speed: body['generation_config']={'speed':speed}
    pcm=b''; words=[]
    for line in req('/tts/sse',body,'POST'):
        line=line.decode().strip()
        if not line.startswith('data:'): continue
        d=json.loads(line[5:])
        if d.get('type')=='chunk' and d.get('data'): pcm+=base64.b64decode(d['data'])
        if d.get('type')=='timestamps':
            wt=d.get('word_timestamps') or {}; words+= [[w,s,e] for w,s,e in zip(wt.get('words',[]),wt.get('start',[]),wt.get('end',[]))]
    with wave.open(out,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes(pcm)
    return len(pcm)/2/44100, words
os.makedirs('vo',exist_ok=True)
mode=sys.argv[1]
if mode=='samples':
    vs=json.load(req('/voices?limit=100&language=en')) if True else []
    vs=vs.get('data',vs) if isinstance(vs,dict) else vs
    cand=[v for v in vs if any(k in (v.get('description','')+' '+v.get('name','')).lower() for k in ['narrat','documentar','storytell','newsman','announcer','deep'])
          and (os.environ.get('GENDER','female')!='female' or any(k in (v.get('description','')+' '+v.get('name','')+' '+str(v.get('gender',''))).lower() for k in ['female','woman','feminine',' her ','she ']))]
    if len(cand)<4: cand+= [v for v in vs if str(v.get('gender','')).lower().startswith('fem') and v not in cand]
    json.dump([{k:v.get(k) for k in ['id','name','description']} for v in vs],open('vo/voices.json','w'),indent=1)
    line='In 1494, two kingdoms took a map, drew one single line, and split the entire world in half.'
    for i,v in enumerate(cand[:8]):
        try: d,_=tts(line,v['id'],f"vo/sample_{i}.wav"); print('sample',i,v['name'],round(d,1))
        except Exception as e: print('fail',v['name'],e)
    json.dump([{k:v.get(k) for k in ['id','name','description']} for v in cand[:8]],open('vo/samples.json','w'),indent=1)
else:
    vid=sys.argv[2]; sp=os.environ.get('SPEED') or None
    meta=[]
    for sid,txt in json.load(open('usamap/'+(open('usamap/cart_script.txt').read().strip() if os.path.exists('usamap/cart_script.txt') else 'script.json'))):
        d,w=tts(txt,vid,f'vo/c_{sid}.wav',sp); meta.append([sid,d,w]); print(sid,round(d,2),len(w))
    json.dump(meta,open('vo/c_meta.json','w'))
