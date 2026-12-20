const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ids=JSON.parse(fs.readFileSync('/tmp/memes/ids.json'));
for(const id of ids){const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
await p.goto('file:///tmp/memes/html/'+id+'.html');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/memes/out/'+id+'.png'});await p.close();}
await b.close();})();
