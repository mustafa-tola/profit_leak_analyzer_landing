import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {launchChrome,withServer,writeResult,sleep,SCREENSHOTS} from './lib/cdp.mjs';

// Inspect the fonts Chrome actually used. CSS fallback lists alone cannot
// establish that an installed font rendered a particular script.
const records=[];
await withServer(async ({base})=>{
  const chrome=await launchChrome();
  const {send,evaluate,navigate}=chrome;
  try {
    await send('DOM.enable');
    await send('CSS.enable');
    await send('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:false});
    for (const prefix of ['', '/ur','/urr']) {
      for (const path of ['', '/industries','/privacy','/terms', ...(prefix?[]:['/demo'])]) {
        const url=(prefix+path)||'/';
        await navigate(base+url);
        await sleep(400);
        await evaluate('document.fonts.ready.then(()=>true)');
        const {root}=await send('DOM.getDocument');
        const {nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector:'h1'});
        const {fonts}=await send('CSS.getPlatformFontsForNode',{nodeId});
        for(const theme of ['light','dark']) {
          if(await evaluate("document.documentElement.classList.contains('dark')") !== (theme==='dark')) {
            await evaluate("document.querySelector('[data-locale-ui=theme-toggle]').click()");
            await sleep(350);
          }
          const state=await evaluate(`(()=>{
            const root=document.documentElement;
            const colors=[...document.querySelectorAll('#language-select,svg tspan')].map(el=>{
              const style=getComputedStyle(el);
              let back=el;
              while(back && getComputedStyle(back).backgroundColor==='rgba(0, 0, 0, 0)')back=back.parentElement;
              const bg=back && getComputedStyle(back).backgroundColor;
              const fg=el.tagName==='SELECT'?style.color:style.fill;
              function lum(color) {
                if(!color?.startsWith('rgb('))return NaN;
                return color.match(/[0-9.]+/g).map(n=>Number(n)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
                  .reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
              }
              const a=lum(fg),b=lum(bg);
              return [el.tagName,fg,bg,Number(((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2))];
            });
            return {overflow:root.scrollWidth-root.clientWidth, colors:[...new Set(colors.map(c=>JSON.stringify(c)))].map(s=>JSON.parse(s))};
          })()`);
          records.push({url,theme,fonts,...state});
          if(!path) {
            const {data}=await send('Page.captureScreenshot',{format:'png'});
            await writeFile(join(SCREENSHOTS,(prefix.slice(1)||'en')+'-home-320-'+theme+'.png'),Buffer.from(data,'base64'));
          }
        }
      }
    }
  } finally {await chrome.close();}
});
await writeResult('fonts.json',records);
console.log(records.length,'checks',records.filter(x=>x.overflow>1).map(x=>x.url),'overflow');
if(records.some(x=>x.overflow>1||!x.fonts.length||x.colors.some(c=>!(c[3]>=4.5))))process.exitCode=1;
