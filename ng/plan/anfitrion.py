import sys,json
sys.path[:0]=['/home/claude/ng117/plan','/home/claude/ng117/sp/herramientas'];import kit
from orden import *
A={'de':[-255,-290],'nl':[-250,-90],'no':[-150,-170],'se':[100,268]}
def aplica(c,h,geo):
    if h in A: c['escena']['MX0A']=A[h];c['escena']['seco']=False
    x,y=c['escena']['MX0A'];E=geo['E'];X0,_,Y0,_=geo['rect'];X=(geo['anc'][0]+x)/E+X0;Y=(geo['anc'][1]+y)/E+Y0
    p=kit.inversa(X,Y,*geo['C']);t=[kit.tierra(*kit.inversa(X+a*45/E,Y+b*30/E,*geo['C'])) for a,b in((0,0),(1,0),(-1,0),(0,1),(0,-1))]
    c['escena']['PUBLICO']=[q for q in c['escena']['PUBLICO'] if ((lambda z:((z[0]-X)**2+(z[1]-Y)**2)**.5*E)(kit.laea(q[1],q[2],*geo['C'])))>170]
    print(h,[round(v,1) for v in p],'MAR' if not any(t) else t,[q[0] for q in c['escena']['PUBLICO']],c['escena']['seco'])
if __name__=='__main__':
    for n,t,h in SH:
        if t=='fit': c=kit.leer(kit.J(n,'_cfg'));aplica(c,h,kit.leer(kit.J(n,'_geo')));kit.guardar(kit.J(n,'_cfg'),c)
