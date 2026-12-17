# Busca en Wikimedia Commons y descarga miniaturas de 2400 px con su licencia
import json, urllib.request, urllib.parse, os, sys, re
Q=[l.strip() for l in open('usamap/commons_q.txt') if l.strip()]
os.makedirs('img',exist_ok=True); meta=[]
UA={'User-Agent':'usamap-bot/1.0 (github actions; xmp24)'}
for qi,q in enumerate(Q):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=8,prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=2400))
    try: d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
    except Exception as e: print('FAIL',q,e); continue
    pages=sorted(d.get('query',{}).get('pages',{}).values(),key=lambda p:p.get('index',99))
    for k,p in enumerate(pages[:6]):
        ii=p['imageinfo'][0]; md=ii.get('extmetadata',{})
        if ii.get('width',0)<1200: continue
        url=ii.get('thumburl') or ii['url']; fn=f'img/q{qi:02d}_{k}.jpg'
        try:
            data=urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=120).read(); open(fn,'wb').write(data)
        except Exception as e: print('dl fail',url,e); continue
        meta.append(dict(file=fn,q=q,title=p['title'],lic=md.get('LicenseShortName',{}).get('value',''),artist=re.sub('<[^>]+>','',md.get('Artist',{}).get('value',''))[:120],page='https://commons.wikimedia.org/wiki/'+urllib.parse.quote(p['title'].replace(' ','_'))))
        print('OK',fn,p['title'][:70],meta[-1]['lic'])
json.dump(meta,open('img/meta.json','w'),indent=1)
