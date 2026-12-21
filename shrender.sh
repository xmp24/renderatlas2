#!/bin/bash
# shrender.sh TAG "S1:4,S10:4" -> push engine to sh-r-TAG (push trigger renders on GH Actions)
set -e
E=/home/claude/ashorts; TAG=$1
python3 - "$2" <<'PY'
import json,sys,math
comps=[]
for part in sys.argv[1].split(','):
    c,j=part.split(':'); t=json.load(open(f'/home/claude/ashorts/src/sh/{c.lower()}_tl.json'))['total']
    comps.append(dict(comp=c,jobs=int(j),frames=math.ceil(t*60)))
json.dump(dict(comps=comps),open('/home/claude/ashorts/render.json','w')); print(comps)
PY
W=/dev/shm/shpush-$TAG; rm -rf $W; mkdir -p $W
(cd $E && tar --exclude=node_modules --exclude=stills.mjs --exclude=data --exclude=vo --exclude=out --exclude=scripts -cf - .) | tar -xf - -C $W
cd $W && git init -q -b sh-r-$TAG && git add -A && git -c user.name=atlas -c user.email=atlas@users.noreply.github.com commit -qm "shorts $TAG"
for t in 1 2 3 4; do git push -q -f https://github.com/xmp24/renderatlas2 HEAD:refs/heads/sh-r-$TAG && break; sleep $((t*8)); done
echo pushed sh-r-$TAG
