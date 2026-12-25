#!/bin/sh
# full.sh  (or PARTS="2 3" full.sh, to redo only some 26 s pieces)
# FILM=expansion, matrioshka or engine picks another film
# renders the whole film as independent pieces, two browsers at a time, then joins them with the score
cd "$(dirname "$0")/.."; F=${FILM:-swarm}
case $F in swarm) END=258; N=dyson-swarm; P=film/out/parts; A=film/out/score.wav;; matrioshka) END=148; N=matrioshka-brain;; engine) END=146; N=stellar-engine;; expansion) END=154; N=swarm-expansion;; esac
STEP=26; P=${P:-film/out/parts-$F}; A=${A:-film/out/score-$F.wav}; mkdir -p $P
lane() { i=$1; while [ $((i*STEP)) -lt $END ]; do case " ${PARTS:-all} " in *" $i "*|" all ") ;; *) i=$((i+2)); continue;; esac; b=$(( (i+1)*STEP )); [ $b -gt $END ] && b=$END
	node film/render.mjs --film=$F --port=$((5211+$1)) --from=$((i*STEP)) --to=$b --out=$P/$(printf %02d $i).mp4 2>&1 | grep -vE "optimized|^[0-9]+$|loaded" || true; i=$((i+2)); done; }
lane 0 & lane 1 & wait
i=0; : > $P/list.txt; while [ $((i*STEP)) -lt $END ]; do f=$(printf %02d $i).mp4; [ -s $P/$f ] || { echo "missing $f"; exit 1; }; e=$(( (i+1)*STEP )); [ $e -gt $END ] && e=$END; n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $P/$f); [ "$n" = $(( (e-i*STEP)*30 )) ] || { echo "$f has $n frames, not $(( (e-i*STEP)*30 )): redo it with PARTS=$i"; exit 1; }; echo "file '$f'" >> $P/list.txt; i=$((i+1)); done
ffmpeg -y -loglevel error -f concat -safe 0 -i $P/list.txt -i $A -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart film/out/$N.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,duration -of csv=p=0 film/out/$N.mp4
