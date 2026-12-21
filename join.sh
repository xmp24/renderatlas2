#!/bin/bash
# Une los trozos: ./join.sh  -> recrea los 3 mp4 (y comprueba sha256 con SHA256SUMS)
cd "$(dirname "$0")"
for f in mp4_parts/*.part_aa; do b=${f%.part_aa}; b=${b##*/}; cat mp4_parts/$b.part_* > "$b"; echo "unido $b"; done
sha256sum -c SHA256SUMS
