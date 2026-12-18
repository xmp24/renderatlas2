# Descarga previews HQ de Freesound con licencia CC0 (sin atribución, uso comercial libre)
import re, os, json, urllib.request, urllib.parse, html, time
Q=[l.strip() for l in open('usamap/sfx_q.txt') if l.strip()]
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) usamap'}
os.makedirs('sfx',exist_ok=True); meta=[]
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20).read()
# packs CC0 de OpenGameArt
import zipfile, io
for u in ['https://opengameart.org/sites/default/files/100-CC0-SFX.zip','https://opengameart.org/sites/default/files/100-CC0-SFX-2.zip','https://opengameart.org/sites/default/files/kenney_interfacesounds.zip','https://opengameart.org/sites/default/files/kenney_impactsounds.zip','https://opengameart.org/sites/default/files/kenney_uiaudio.zip','https://opengameart.org/sites/default/files/kenney_rpgaudio.zip']:
    try:
        z=zipfile.ZipFile(io.BytesIO(get(u))); d='sfx/oga_'+u.split('/')[-1][:-4]; os.makedirs(d,exist_ok=True)
        for n in z.namelist():
            if n.lower().endswith(('.ogg','.wav','.mp3')): open(d+'/'+os.path.basename(n),'wb').write(z.read(n))
        print('OK',u,len(os.listdir(d)))
    except Exception as e: print('FAIL',u,e)

for qi,q in enumerate(Q):
    u='https://freesound.org/search/?'+urllib.parse.urlencode({'q':q,'f':'license:"Creative Commons 0"','s':'Downloads desc'})
    try: h=get(u).decode('utf8','ignore')
    except Exception as e: print('FAIL',q,e); continue
    mp3=[(u.replace('-lq.','-hq.'),sid) for u,sid in re.findall(r'(https://cdn\.freesound\.org/previews/\d+/(\d+)_\d+-[lh]q\.mp3)',h)]
    if qi==0: open('sfx/_page0.html','w').write(h[:200000])
    seen=[]
    for url,sid in mp3:
        if sid in seen: continue
        seen.append(sid)
        if len(seen)>6: break
        m=re.search(r'href="/people/([^/]+)/sounds/'+sid+r'/"[^>]*>([^<]{1,90})<',h)
        name=html.unescape(m.group(2)).strip() if m else sid
        fn=f"sfx/{qi:02d}_{re.sub('[^a-z0-9]+','-',q.lower())}_{len(seen)}.mp3"
        try: open(fn,'wb').write(get(url))
        except Exception as e: print('dl fail',url); continue
        meta.append(dict(file=fn,q=q,id=sid,name=name,user=m.group(1) if m else ''))
    print(q,len(seen)); time.sleep(0.5)
json.dump(meta,open('sfx/meta.json','w'),indent=0); print('total',len(meta))

