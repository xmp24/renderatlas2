set -x
W=/home/claude/ng117; sudo mkdir -p /home/claude /mnt/user-data/outputs/music_lib; sudo chown -R $USER /home/claude /mnt/user-data; cp -r ng $W; ln -s $PWD/music /mnt/user-data/outputs/music_lib/freepd
mkdir -p $W/out $W/mix $W/sp/.venv/bin; ln -s $(which python3) $W/sp/.venv/bin/python; H=$PWD; R=$H/res; mkdir -p $R; cd $W
U=https://x-access-token:$TK@github.com/xmp24/renderatlas2
if [ -f $H/qa.txt ]; then
 export R; q(){ curl -sfL https://raw.githubusercontent.com/xmp24/renderatlas2/s117-v$1/v.mp4 -o out/s$1.mp4; python3 tools/qa.py $1 > $R/qa$1.json 2>$R/err$1.txt; cp out/s$1_hoja.jpg $R/; ffmpeg -v error -y -i out/s$1.mp4 -vf "fps=2,scale=150:-1,tile=17x4" -frames:v 1 $R/d$1.jpg; }; export -f q
 xargs -P4 -I{} bash -c 'q {}' < $H/qa.txt; B=s117-qares-$(head -1 $H/qa.txt)
else
 python3 -c "
import sys;sys.path.insert(0,'plan')
from orden import frames
for l in open('data/lista.txt'):
    n,f,d=l.split()
    if int(n)>=13: print(n,frames(int(n)),'-');d!='-' and print(n,frames(int(n)),d)" > j.txt
 export R; m(){ [ $3 = - ] && unset DUB || export DUB=$3; s=s$1$([ $3 = - ] || echo _$3); python3 tools/mezcla.py $1 $2 > $R/$s.json 2>$R/$s.err && ffmpeg -v error -y -i mix/$s.wav -c:a flac -sample_fmt s32 $R/$s.flac; }; export -f m
 # los dos idiomas de un mismo short comparten fx.wav: primero todos los ingleses, luego los doblajes
 grep -- ' -$' j.txt | xargs -P4 -L1 bash -c 'm $0 $1 $2'; grep -v -- ' -$' j.txt | xargs -P4 -L1 bash -c 'm $0 $1 $2'; B=s117-mixout
fi
cd $R; git init -q; git add .; git -c user.name=atlas -c user.email=atlas@users.noreply.github.com commit -qm r; git push -q -f $U HEAD:refs/heads/$B
