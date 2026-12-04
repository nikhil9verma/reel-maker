import {loadEnv} from './lib.mjs';
import {listen} from './gemini.mjs';
loadEnv();
const d=process.env.TAKES_DIR ?? 'reels/noor/gem/';
const files=process.argv.slice(2).map(x=>({path:d+x,mime:'audio/mp3'}));
const brief=process.env.TAKES_BRIEF ?? 'an emotional 60-second animated history reel. Judge emotional depth and modulation, naturalness, smoothness and pronunciation';
const out=await listen({files, prompt:`These are ${files.length} takes (in order: ${process.argv.slice(2).join(', ')}) of the same narration for ${brief}. Ignore pause lengths (they will be shortened later). Judge as a demanding voice director: emotional depth and modulation, naturalness (human storyteller, not announcer or robotic), smoothness and continuity (no sudden pace or loudness jumps), and pronunciation. Score each take 1-10 per criterion, list any mispronounced or stumbled words with timestamps, and pick the best take. Be concise.`});
console.log(out);
