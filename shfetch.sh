#!/bin/bash
# ghfetch.sh TAG COMP NJOBS AUDIO OUT  -> decrypt segments, concat, mux audio, QA frame count
set -e
TAG=$1; C=$2; NJ=$3; AUDIO=$4; OUT=$5
REPO=https://github.com/xmp24/renderatlas2
D=/dev/shm/fetch-$TAG-$C; rm -rf $D; mkdir -p $D; cd $D; git init -q g
: > list.txt
for i in $(seq 0 $((NJ-1))); do
  ( cd g; for t in 1 2 3 4; do git fetch -q --depth 1 $REPO "+refs/heads/out-sh-r-$TAG-$C-$i:refs/remotes/o/s$i" && break; sleep 6; done; mkdir -p ../s$i; git archive o/s$i | tar -x -C ../s$i; git update-ref -d refs/remotes/o/s$i )
  openssl pkeyutl -decrypt -inkey ~/.atlas/render_priv.pem -in s$i/k.enc -out k.txt
  openssl enc -d -aes-256-cbc -pbkdf2 -pass file:k.txt -in s$i/seg.bin -out p$i.mp4; rm -rf k.txt s$i
  echo "file 'p$i.mp4'" >> list.txt
done
TOTAL=$(python3 -c "import json,math;print(math.ceil(json.load(open('/home/claude/ashorts/src/sh/${C,,}_tl.json'))['total']*60))")
ffmpeg -v error -y -f concat -safe 0 -i list.txt -i $AUDIO -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t $(python3 -c "print($TOTAL/60)") -movflags +faststart $OUT
n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $OUT)
rm -rf $D
[ "$n" = "$TOTAL" ] && echo "QA OK $OUT frames $n $(du -h $OUT|cut -f1)" || echo "QA FAIL $n vs $TOTAL"
