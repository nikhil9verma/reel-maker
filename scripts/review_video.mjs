import {loadEnv} from './lib.mjs';
import {listen} from './gemini.mjs';
loadEnv();
const out = await listen({files: [{path: process.argv[2], mime: 'video/mp4'}], prompt: `You are a demanding editor for a viral animated history Instagram Reel (account anime.history.reels). Watch and listen to the whole reel. Story: Noor Inayat Khan, who wrote fairy tales for children, became the first woman radio operator sent into Nazi-occupied France, refused to come home, was betrayed, chained, gave nothing away, and was killed at Dachau; her last word "Liberté". Standing rules: 30-60 s, tight, depth and emotion first, narration smooth and continuous, slightly slow, slowing on key moments; characters' facial expressions must change with each scene's emotion; ending calls back to the opening; small "anime.history.reels" watermark.
Score 1-10: hook, story clarity, emotional depth, expressions (list any scene where a face does NOT fit the moment, with timestamp), narration, music & SFX (too loud/quiet, fitting?), visuals, captions, pacing, ending. Then list the top 5 concrete fixes with timestamps, most important first. Be strict and concise.`});
console.log(out);
