import sys,os,json
sys.path[:0]=['/home/claude/ng117/plan','/home/claude/ng117/sp/herramientas']
import kit,shutil
from orden import *; from fit import F
A=json.load(open('/home/claude/ng117/data/areas.json'));M={c['n'] for c in kit.mundo()}
sel=sys.argv[1:] or list(F)
for h in sel:
    seis,preg,uni,T=F[h];N=BY['fit',h]
    for k in seis.split(',')+[h,preg]:
        assert kit.paises()[k]['mapa'] in M,k
    s=sum(A[k][1] for k in seis.split(','))/A[h][1];print('#####',N,h,seis,f'{100*s:.2f}%',len(seis.split(',')))
    for x in ('','_cfg','_dur','_pal','_geo'):
        p=kit.J(N,x)
        if p.exists() and not (x in('_dur','_pal') and os.path.isdir(f'voces_originales/s{N}')): p.unlink()
    kit.nuevo(N,[h,seis,preg])
    c=kit.leer(kit.J(N,'_cfg'));c['VAT']=uni[3];c['UNI']=dict(n=uni[0],a=uni[1],pl=uni[2]);c['fx']='audio_cabe.py';c['MG']=round(1400/c['mapa']['E'])
    if h=='gb': c['nombre']='THE UK';c['escena'].pop('titulo',None)
    if h=='nl': c['nombre']='THE NETHERLANDS';c['escena'].update(titulo=108,barra=36)
    if h=='nz': c['escena']['barra']=40
    if h=='au': c['PUM2']='THUD!'
    if h=='de': c['grad']='linear-gradient(180deg, #55504e 0% 36%, #f0202c 36% 58%, #ffce1f 58% 100%)'
    if h=='jp': c['grad']='linear-gradient(180deg, #fbfbf7 0% 30%, #e0263c 30% 66%, #fbfbf7 66% 100%)'
    if h=='nl': c['grad']='linear-gradient(180deg, #e0303a 0% 38%, #fbfbf7 38% 60%, #3f74d1 60% 100%)'
    if h in('gb','au','nz'): c['grad']='linear-gradient(180deg, #3f6fd1 0% 38%, #fbfbf7 38% 58%, #e2304a 58% 100%)'
    if h=='no': c['grad']='linear-gradient(180deg, #e2304a 0% 40%, #fbfbf7 40% 58%, #3f6fd1 58% 100%)'
    if h=='se': c['grad']='linear-gradient(180deg, #2f8fd6 0% 42%, #fecc02 42% 60%, #2f8fd6 60% 100%)'
    if h=='ca': c['escena']['BR0']=[-150,64.5]
    c['escena']['PUBLICO']=[p for p in c['escena']['PUBLICO'] if p[0] not in ('aq','sx')]
    import importlib;ov=json.load(open('/home/claude/ng117/plan/fit_ajustes.json')).get(h,{})
    for k,v in ov.get('escena',{}).items(): c['escena'][k]=v
    for k,v in ov.get('mapa',{}).items(): c['mapa'][k]=v
    kit.guardar(kit.J(N,'_cfg'),c)
    S=kit.leer(kit.J(N));S['titulo']=f'HOW MANY COUNTRIES FIT IN {c["nombre"]}?';S['_fuentes']='Wikipedia, List of countries and dependencies by area (total area)'
    for m in S['msgs']:
        em,tx=T[m['id']];m['texto']=tx;m['voz']=f'[{em}] '+tx.replace('…','...');m['estab']=.5;m.pop('voz_de',None)
        if h=='au' and m['id']=='a3': m['cara']='feliz'
        if h=='es' and m['id']=='a3': m['cara']='feliz'
    assert [m['id'] for m in S['msgs']]==list(T)
    kit.guardar(kit.J(N),S);kit.provisional(N);kit.mapa(N);__import__('subprocess').run(['python3','herramientas/fondo.py','laea',f'public/shorts/s{N}/fondo.jpg',f's{N}',str(c['MG'])],check=True)
kit.registrar()
