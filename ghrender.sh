#!/bin/bash
# push engine to a colors-r-<tag> branch -> GH Actions renders (push trigger). usage: ghrender.sh TAG "Red:16,Blue:14" [only json]
set -e
E=/home/claude/colors/engine; TAG=$1
python3 - "$2" <<'PY'
import json,sys
comps=[]
for part in sys.argv[1].split(','):
    c,j=part.split(':'); t=json.load(open(f'/home/claude/colors/engine/src/{c.lower()}_tl.json'))['total']
    comps.append(dict(comp=c,jobs=int(j),frames=t))
json.dump(dict(comps=comps),open('/home/claude/colors/engine/render.json','w'))
print(comps)
PY
W=/dev/shm/ghpush-$TAG; rm -rf $W; mkdir -p $W
(cd $E && tar --exclude=node_modules --exclude=stills.mjs -cf - .) | tar -xf - -C $W
cd $W && git init -q -b colors-r-$TAG && git add -A && git -c user.name=atlas -c user.email=atlas@users.noreply.github.com commit -qm "colors render $TAG"
for t in 1 2 3 4; do git push -q -f https://github.com/xmp24/renderatlas2 HEAD:refs/heads/colors-r-$TAG && break; sleep $((t*8)); done
echo pushed colors-r-$TAG
