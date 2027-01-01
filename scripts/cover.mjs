import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
const b='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl=await bundle({entryPoint: process.cwd()+'/src/index.ts'});
const inputProps=JSON.parse(fs.readFileSync('reels/'+process.argv[2]+'/cover-props.json','utf8'));
const composition=await selectComposition({serveUrl,id:'Reel',inputProps,browserExecutable:b});
await renderStill({composition,serveUrl,output:'out/'+process.argv[2]+'/cover.png',frame:60,inputProps,imageFormat:'png',browserExecutable:b});
