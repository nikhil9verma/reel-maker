#!/usr/bin/env python3
"""Raw speech-to-text of the narration as it was actually voiced, for scripts/qa_sync.mjs.

usage: asr_check.py <reelId> [audio]     (default audio: public/reels/<id>/voice.wav)
writes reels/<id>/asr.json  ([{text,start,end}], what the recogniser HEARD, not the script)

qa_sync.mjs compares every number in the script with the numbers heard at the same moment,
so a TTS take that says "nineteen seventy" for "1971" fails QA before anything is rendered.
Uses the same Parakeet model as align.py (sherpa-onnx, CPU).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align import asr_words, load  # noqa: E402

if __name__ == '__main__':
    rid = sys.argv[1]
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    audio = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, 'public', 'reels', rid, 'voice.wav')
    words = asr_words(load(audio))
    out = os.path.join(root, 'reels', rid, 'asr.json')
    json.dump([{'text': w['text'], 'start': round(w['start'], 3), 'end': round(w['end'], 3)} for w in words], open(out, 'w'), indent=1)
    print(f'[asr] {rid}: {len(words)} words heard -> {out}')
