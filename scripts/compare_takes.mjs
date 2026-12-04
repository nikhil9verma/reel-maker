import {loadEnv} from './lib.mjs';
import {listen} from './gemini.mjs';
loadEnv();
const d=process.env.TAKES_DIR ?? 'reels/noor/gem/';
const files=process.argv.slice(2).map(x=>({path:d+x,mime:'audio/mp3'}));
const out=await listen({files, prompt:`These are ${files.length} takes (in order: ${process.argv.slice(2).join(', ')}) of the same narration for an emotional 60-second animated history reel about Noor Inayat Khan. Ignore pause lengths (they will be shortened later). Judge as a demanding voice director: emotional depth and modulation (gentle start, cold turn on "The Nazis chained her", quiet steel on "She refuses", hush on "betrayed", restrained grief in prison lines, reverent last word, warm proud ending), naturalness (human storyteller, not announcer or robotic), smoothness and continuity (no sudden pace or loudness jumps), and pronunciation of "Noor Inayat Khan", "Tipu Sultan", "Madeleine", "Dachau" (DAH-khow) and "Liberté" (French lee-bair-TAY). Score each take 1-10 per criterion, list any mispronounced or stumbled words with timestamps, and pick the best take. Be concise.`});
console.log(out);
