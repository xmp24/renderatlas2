# Descarga previews HQ de Freesound con licencia CC0 (sin atribución, uso comercial libre)
import re, os, json, urllib.request, urllib.parse, html, time
Q=[l.strip() for l in open('usamap/sfx_q.txt') if l.strip()]
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) usamap'}
os.makedirs('sfx',exist_ok=True); meta=[]
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20).read()
SH=int(os.environ.get('SH','0')); NS=int(os.environ.get('NS','1'))
for qi,q in enumerate(Q):
    if qi%NS!=SH: continue
    if os.path.exists('sfx/meta.json'): pass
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
    print(q,len(seen)); json.dump(meta,open(f'sfx/meta_{SH}.json','w'),indent=0)
json.dump(meta,open(f'sfx/meta_{SH}.json','w'),indent=0); print('total',len(meta))

