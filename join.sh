#!/bin/bash
# Une los trozos y comprueba sha256: ./join.sh  (recrea los 3 mp4 en esta carpeta)
cd "$(dirname "$0")"
for f in mp4_parts/*.part_00; do n=$(basename "$f" .part_00); cat mp4_parts/$n.part_* > "$n"; echo "unido $n"; done
sha256sum -c SHA256SUMS
