import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
const b='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint: process.cwd()+'/src/index.ts'});
const inputProps=JSON.parse(fs.readFileSync('memes/xmas/props.json','utf8'));
const names=JSON.parse(fs.readFileSync('memes/xmas/names.json','utf8'));
const only=process.argv[2]?process.argv[2].split(','):null;
const composition=await selectComposition({serveUrl,id:'Reel',inputProps,browserExecutable:b});
fs.mkdirSync('memes/xmas/panels',{recursive:true});
for (const [i,n] of names.entries()) { if (only && !only.includes(n)) continue;
  await renderStill({composition,serveUrl,output:`memes/xmas/panels/${n}.png`,frame:i*30+24,inputProps,imageFormat:'png',browserExecutable:b}); console.log(n);}
