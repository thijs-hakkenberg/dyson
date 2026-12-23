#!/bin/sh
# Contact sheet of stills: film/sheet.sh out.jpg t1 t2 ...
cd "$(dirname "$0")/out/stills" || exit 1
o=$1; shift; in=""; n=0
for t in "$@"; do in="$in -i $(printf '%5s' "$t" | tr ' ' 0).jpg"; n=$((n+1)); done
r=$(( (n+1)/2 )); f=""; l=""; i=0
while [ $i -lt $n ]; do f="$f[$i:v]scale=960:-1[s$i];"; l="$l[s$i]"; i=$((i+1)); done
lay=""; i=0; while [ $i -lt $n ]; do lay="$lay${lay:+|}$(( (i%2)*960 ))_$(( (i/2)*540 ))"; i=$((i+1)); done
ffmpeg -y -loglevel error $in -filter_complex "$f${l}xstack=inputs=$n:layout=$lay:fill=black" -q:v 3 "$o"
