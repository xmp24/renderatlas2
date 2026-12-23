import json,math,sys
from shapely.geometry import shape,Point
from shapely.ops import nearest_points
from shapely import STRtree
G=json.load(open('/mnt/attach/outputs/_archivo/dbl/ne/geojson/ne_10m_admin_0_countries.geojson'))['features']
S=json.load(open('/mnt/attach/outputs/_archivo/dbl/ne/geojson/ne_10m_admin_0_map_subunits.geojson'))['features']
geo=[];nom=[]
for f in S:
    g=shape(f['geometry'])
    for p in (g.geoms if g.geom_type.startswith('Multi') else [g]): geo.append(p);nom.append(f['properties'].get('NAME_LONG') or f['properties'].get('SUBUNIT'))
def hav(a,b,c,d):
    r=math.radians;h=math.sin(r(d-b)/2)**2+math.cos(r(b))*math.cos(r(d))*math.sin(r(c-a)/2)**2;return 2*6371*math.asin(math.sqrt(h))
V=[(x,y,i) for i,g in enumerate(geo) for x,y in (g.exterior.coords)]
import numpy as np
vx=np.radians([v[0] for v in V]);vy=np.radians([v[1] for v in V]);vi=[v[2] for v in V]
def tierra(lo,la,excl=()):
    p=Point(lo,la);en=[nom[i] for i,g in enumerate(geo) if g.contains(p)]
    d=2*6371*np.arcsin(np.sqrt(np.sin((vy-math.radians(la))/2)**2+np.cos(vy)*math.cos(math.radians(la))*np.sin((vx-math.radians(lo))/2)**2))
    o=np.argsort(d)[:4000];r=[];vis=set()
    for j in o:
        n=nom[vi[j]]
        if n in vis: continue
        vis.add(n);r.append((n,round(float(d[j])),round(V[j][0],2),round(V[j][1],2)))
        if len(r)==3: break
    return en,r
C='''Berlin 52.52 13.405|Munich 48.137 11.575|Hamburg 53.55 9.99|Cologne 50.94 6.96|Mallorca 39.57 2.65|Paris 48.857 2.352|Barfleur 49.67 -1.263|Gatteville 49.695 -1.267|Cherbourg 49.64 -1.62|Montpellier 43.61 3.877|Ales 44.127 4.08|Ganges 43.93 3.71|LeVigan 43.99 3.605|Nimes 43.837 4.36|Marseille 43.297 5.37|Lyon 45.76 4.84|Nice 43.7 7.27|London 51.507 -0.128|Edinburgh 55.95 -3.19|Bermuda 32.3 -64.78|Gibraltar 36.14 -5.35|Manchester 53.48 -2.24|Cardiff 51.48 -3.18|Belfast 54.6 -5.93|Toronto 43.65 -79.38|Vancouver 49.28 -123.12|Montreal 45.5 -73.57|CypressHills 49.62 -110.0|MedicineHat 50.04 -110.68|Resolute 74.7 -94.83|Sydney -33.87 151.21|Melbourne -37.81 144.96|Perth -31.95 115.86|Rockingham -32.28 115.73|Cairns -16.92 145.77|Darwin -12.46 130.84|Brisbane -27.47 153.03|Adelaide -34.93 138.6|Uluru -25.34 131.04|Hobart -42.88 147.33|Auckland -36.85 174.76|Hamilton -37.79 175.28|Wellington -41.29 174.78|Christchurch -43.53 172.64|Queenstown -45.03 168.66|Dunedin -45.87 170.5|Rotorua -38.14 176.25|Oslo 59.91 10.75|Bergen 60.39 5.32|Trondheim 63.43 10.4|Tromso 69.65 18.96|Longyearbyen 78.22 15.65|NyAlesund 78.92 11.93|Stockholm 59.33 18.07|Gothenburg 57.71 11.97|Malmo 55.6 13.0|Kiruna 67.86 20.23|Amsterdam 52.37 4.9|Middelburg 51.5 3.61|Rotterdam 51.92 4.48|Groningen 53.22 6.57|Bonaire 12.15 -68.27|Maastricht 50.85 5.69|Tokyo 35.68 139.69|Osaka 34.69 135.5|Sapporo 43.06 141.35|Naha 26.21 127.68|Kagoshima 31.6 130.56|Amami 28.38 129.49|Rome 41.9 12.5|Milan 45.46 9.19|Naples 40.85 14.27|Etna 37.75 14.99|Turin 45.07 7.69|Cagliari 39.22 9.12|Vatican 41.902 12.453|SanMarino 43.94 12.46|Venice 45.44 12.33|Madrid 40.42 -3.70|Barcelona 41.39 2.17|Seville 37.39 -5.98|Malaga 36.72 -4.42|ACoruna 43.37 -8.4|Valencia 39.47 -0.38|Bilbao 43.26 -2.93|Tenerife 28.29 -16.63|Cordoba 37.89 -4.78|Zaragoza 41.65 -0.89|Foz 43.57 -7.26'''
if __name__=='__main__':
    for c in C.split('|'):
        n,la,lo=c.split();la,lo=-float(la),float(lo);lo=lo+180 if lo<=0 else lo-180
        en,r=tierra(lo,la);print(n,round(la,2),round(lo,2),'EN',en or 'MAR',r)
