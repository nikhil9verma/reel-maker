#!/bin/bash
# usage: _mkvoice.sh <take letter> [tempo]
set -e
X=$1; T=${2:-1.08}; D=reels/rezangla/gem
python3 scripts/gemtrim.py $D/take$X.wav $D/words-take$X.json $D/trim$X.wav $D/words-trim$X.json --sentence 0.36 --comma 0.2 --ellipsis 0.55 --quiet 'dead.,them.,yourselves.' ${HOLD:+--hold $HOLD}
mkdir -p public/reels/rezangla
ffmpeg -y -v error -i $D/trim$X.wav -af "atempo=$T" -ar 44100 -ac 1 public/reels/rezangla/voice.wav
python3 -c "
import json;W=json.load(open('$D/words-trim$X.json'));T=$T
json.dump([{'text':w['text'],'start':round(w['start']/T,3),'end':round(w['end']/T,3)} for w in W],open('reels/rezangla/words.json','w'),indent=0)"
ffprobe -v error -show_entries format=duration -of csv=p=0 public/reels/rezangla/voice.wav
