#!/bin/sh
# full.sh  (or PARTS="2 3" full.sh, to redo only some 26 s pieces)
# renders the whole film as independent pieces, two browsers at a time, then joins them with the score
cd "$(dirname "$0")/.."; END=234; STEP=26; P=film/out/parts; mkdir -p $P
lane() { i=$1; while [ $((i*STEP)) -lt $END ]; do case " ${PARTS:-all} " in *" $i "*|" all ") ;; *) i=$((i+2)); continue;; esac; b=$(( (i+1)*STEP )); [ $b -gt $END ] && b=$END
	node film/render.mjs --port=$((5211+$1)) --from=$((i*STEP)) --to=$b --out=$P/$(printf %02d $i).mp4 2>&1 | grep -vE "optimized|^[0-9]+$|loaded" || true; i=$((i+2)); done; }
lane 0 & lane 1 & wait
i=0; : > $P/list.txt; while [ $((i*STEP)) -lt $END ]; do f=$(printf %02d $i).mp4; [ -s $P/$f ] || { echo "missing $f"; exit 1; }; echo "file '$f'" >> $P/list.txt; i=$((i+1)); done
ffmpeg -y -loglevel error -f concat -safe 0 -i $P/list.txt -i film/out/score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart film/out/dyson-swarm.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,duration -of csv=p=0 film/out/dyson-swarm.mp4
