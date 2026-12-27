import { readFile } from 'node:fs/promises';
import { launchChrome, withServer, writeResult, sleep } from './lib/cdp.mjs';

const axe = await readFile(new URL('../../../review/acceptance/tools.local/node_modules/axe-core/axe.min.js',import.meta.url),'utf8');
const records = [];
const errors = [];
await withServer(async ({base}) => {
  const chrome = await launchChrome();
  const {send,evaluate,navigate} = chrome;
  try {
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`
      window.initial = [];
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) window.initial.push({
          paint:e.name, lang:document.documentElement.lang, dir:document.documentElement.dir
        });
      }).observe({type:'paint',buffered:true});
    `});
    for(const prefix of ['','/ur','/urr']) {
      for(const path of ['', '/industries','/privacy','/terms', ...(prefix?[]:['/demo'])]) {
        const url = (prefix+path)||'/';
        for(const width of [390,768,1280]) {
          await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
          await navigate(base+url);
          await sleep(400);
          await evaluate(axe+';void 0');
          for(const theme of ['light','dark']) {
            if(await evaluate("document.documentElement.classList.contains('dark')") !== (theme==='dark')) {
              await evaluate("document.querySelector('[data-locale-ui=theme-toggle]').click()");
              await sleep(350);
            }
            const result = await evaluate(`(async()=>{
              const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
              return {version:axe.version, paints:window.initial, dark:document.documentElement.classList.contains('dark'),
                passedRules:r.passes.length,manual:r.incomplete.map(x=>x.id),
                manualExamples:r.incomplete.map(x=>[x.nodes[0].target,x.nodes[0].failureSummary]),
                violations:r.violations.map(x=>({rule:x.id,nodes:x.nodes.map(n=>n.target),reason:x.nodes[0].failureSummary}))};
            })()`);
            const row={url,width,theme,...result};
            // Compare actual tab stops with visible controls in DOM order.
            if(theme==='light' && width===1280) {
              const count=await evaluate(`(()=>{
                window.stops=[...document.querySelectorAll('a[href],button,select,input,textarea,summary,[tabindex]')]
                  .filter(el=>el.tabIndex>=0 && !el.matches(':disabled') && el.getClientRects().length &&
                    el.checkVisibility({visibilityProperty:true}) && !el.matches('details:not([open]) > :not(summary) *'));
                return stops.length;
              })()`);
              row.focusOrder=[];
              row.controls=await evaluate("stops.map(el=>el.tagName+' '+(el.getAttribute('aria-label')||el.innerText||'').trim().slice(0,48))");
              for(let i=0;i<count;i++) {
                for (const type of ['keyDown','keyUp'])
                  await send('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
                row.focusOrder.push(await evaluate('stops.indexOf(document.activeElement)'));
              }
              if(!count || row.focusOrder.some((n,i)=>n!==i)) errors.push([url,'focus order']);
              await evaluate('window.scrollTo(0,0)');
            }
            if(!result.paints.some(p=>p.paint==='first-contentful-paint') ||
              result.paints.some(p=>p.dir!==(prefix==='/ur'?'rtl':'ltr')) ||
              result.dark!==(theme==='dark') || result.violations.length) errors.push([url,width,theme]);
            records.push(row);
          }
        }
      }
    }
  } finally { await chrome.close(); }
});
await writeResult('wcag.json',{errors,records});
console.log(records.length,'states',errors.length,'with issues');
if(errors.length || records.length!==78) process.exitCode=1;
