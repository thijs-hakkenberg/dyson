#!/bin/sh
# look.sh out.jpg t1 t2 ...  renders stills in two parallel browsers and tiles them (FILM=expansion, matrioshka or engine for the others)
cd "$(dirname "$0")/.."; o=$1; shift; n=$(( ($#+1)/2 )); a=; b=; i=0
for t in "$@"; do if [ $i -lt $n ]; then a="$a,$t"; else b="$b,$t"; fi; i=$((i+1)); done
node film/render.mjs --port=5211 --w=${W:-1280} --film=${FILM:-swarm} --stills=${a#,} 2>&1 | grep -vE "^still|optimized|loaded" &
[ -n "$b" ] && node film/render.mjs --port=5212 --w=${W:-1280} --film=${FILM:-swarm} --stills=${b#,} 2>&1 | grep -vE "^still|optimized|loaded" &
wait; film/sheet.sh "$o" "$@"
