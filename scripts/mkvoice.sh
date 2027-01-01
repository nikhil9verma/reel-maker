#!/bin/bash
# usage: scripts/mkvoice.sh <reel id> <take letter> [tempo]   (env: SENT, COM, HOLD, QUIET)
# gemtrim the Gemini take, apply one uniform tempo, write public/reels/<id>/voice.wav + reels/<id>/words.json
set -e
K=$1; X=$2; T=${3:-1.10}; D=reels/$K/gem
python3 scripts/gemtrim.py $D/take$X.wav $D/words-take$X.json $D/trim$X.wav $D/words-trim$X.json --sentence ${SENT:-0.3} --comma ${COM:-0.17} --ellipsis 0.55 ${QUIET:+--quiet "$QUIET"} ${HOLD:+--hold "$HOLD"}
mkdir -p public/reels/$K
ffmpeg -y -v error -i $D/trim$X.wav -af "atempo=$T" -ar 44100 -ac 1 public/reels/$K/voice.wav
python3 -c "
import json;W=json.load(open('$D/words-trim$X.json'));T=$T
json.dump([{'text':w['text'],'start':round(w['start']/T,3),'end':round(w['end']/T,3)} for w in W],open('reels/$K/words.json','w'),indent=0)"
ffprobe -v error -show_entries format=duration -of csv=p=0 public/reels/$K/voice.wav
