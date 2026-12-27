import { launchChrome, sleep, withServer, writeResult } from './lib/cdp.mjs';

const checks=[];
await withServer(async ({base})=>{
  const chrome=await launchChrome();
  try {
    const {navigate,evaluate,send}=chrome;
    // Prevent hydration from masking a stale direction set by inline boot code.
    await send('Network.setBlockedURLs',{urls:['https://*','*.js']});
    await navigate(base+'/');
    await evaluate("localStorage.setItem('marginovia.theme','dark')");
    for (const [prefix,lang,dir,stale] of [['','en','ltr','ur'],['/ur','ur-PK','rtl','urr'],['/urr','ur-Latn-PK','ltr','ur']]) {
      await evaluate("localStorage.setItem('marginovia.locale','"+stale+"')");
      for (const path of ['', '/industries','/privacy','/terms']) {
        const url=(prefix+path)||'/';
        await navigate(base+url);
        for(let n=0;n<40;n++) {
          if(await evaluate("performance.getEntriesByName('first-contentful-paint').length")) break;
          await sleep(100);
        }
        const state=await evaluate(`({
          lang:document.documentElement.lang,
          dark:document.documentElement.classList.contains('dark'),
          dir:getComputedStyle(document.documentElement).direction,
          fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
          heading:document.querySelector('h1')?.innerText
        })`);
        checks.push({url,stale,...state,pass:Boolean(state.dark && state.heading && state.fcp && state.lang===lang && state.dir===dir)});
      }
    }
  } finally { await chrome.close(); }
});
const failed=checks.filter(x=>!x.pass).length;
await writeResult(process.argv.includes('--before')?'first-paint-before.json':'first-paint.json',{checks,failed});
console.log(checks.length,'pre-hydration checks, failures',failed);
if(failed) process.exitCode=1;
