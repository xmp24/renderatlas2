import difflib,re
UN='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
norm=lambda s: re.sub(r"[^a-z0-9']",'',s.lower().replace('’',"'"))
def pal(esperado,ws,dur):
    """tiempo de cada palabra esperada (separada por espacios) a partir de las palabras del ASR; lo que no casa se reparte por longitud"""
    E=esperado.split(' ');A=[(norm(w['word']),max(0,w['start']),w.get('end',w['start']+.2)) for w in ws if norm(w['word'])]
    n=len(E);T=[None]*n
    for a,b,k in difflib.SequenceMatcher(None,[norm(x) for x in E],[x[0] for x in A],autojunk=False).get_matching_blocks():
        for i in range(k):
            if norm(E[a+i]): T[a+i]=A[b+i][1]
    if A and T[0] is None: T[0]=0.0
    if T[0] is None: T[0]=0.0
    T[0]=0.0;fin=min(dur,A[-1][2]) if A else dur
    i=0
    while i<n:
        if T[i] is None:
            j=i
            while j<n and T[j] is None: j+=1
            t0=T[i-1];t1=T[j] if j<n else fin;L=[len(E[k])+1 for k in range(i-1,j)];S=sum(L);ac=0
            for k in range(i,j): ac+=L[k-i];T[k]=t0+(t1-t0)*ac/S
            i=j
        else: i+=1
    for k in range(1,n): T[k]=max(T[k],T[k-1]+.04)
    return [round(min(x,dur-.05),2) for x in T]
