import { launchChrome, PREVIEW, sleep, withServer, writeResult } from './lib/cdp.mjs';

const rows = [];
const languages = { en:'en', ur:'ur-PK', urr:'ur-Latn-PK' };
const next = { en:'ur', ur:'urr', urr:'en' };
const url = (language, page) => ((language === 'en' ? '' : '/' + language) + page) || '/';
await withServer(async ({base}) => {
  const chrome = await launchChrome();
  const {navigate,send,evaluate} = chrome;
  const read = () => evaluate(`({
    path:location.pathname, lang:document.documentElement.lang, dir:document.documentElement.dir,
    canonical:document.querySelector('link[rel=canonical]')?.href,
    heading:document.querySelector('h1')?.innerText,
    selected:document.querySelector('#language-select')?.value,
    stored:localStorage.getItem('marginovia.locale'),
    theme:localStorage.getItem('marginovia.theme'),
    dark:document.documentElement.classList.contains('dark'),
    navigation:performance.getEntriesByType('navigation')[0].type
  })`);
  try {
    for (const page of ['','/industries','/privacy','/terms']) {
      for (const language of Object.keys(next)) {
        const path = url(language,page);
        await navigate(base+path);
        await sleep(400);
        const direct = await read();
        await evaluate("document.querySelector('header [data-locale-ui=theme-toggle]').click()");
        await sleep(200);
        const target = next[language];
        await evaluate(`(() => {
          const select = document.querySelector('#language-select');
          select.value = '${target}';
          select.dispatchEvent(new Event('change',{bubbles:true}));
        })()`);
        for (let attempt=0;attempt<60;attempt++) {
          await sleep(150);
          if (await evaluate("document.readyState==='complete' && location.pathname==='"+url(target,page)+"'")) break;
        }
        const switched = await read();
        await send('Page.reload',{ignoreCache:true});
        for (let attempt=0;attempt<60;attempt++) {
          await sleep(150);
          if (await evaluate("document.readyState==='complete' && performance.getEntriesByType('navigation')[0].type==='reload'")) break;
        }
        const reload = await read();
        const matches = (s,code) => s.path===url(code,page) && s.selected===code &&
          s.lang===languages[code] && s.dir===(code==='ur'?'rtl':'ltr') && !!s.heading &&
          s.canonical==='https://marginovia.com'+s.path;
        const pass = matches(direct,language) && reload.navigation==='reload' &&
          switched.heading!==direct.heading && switched.heading===reload.heading &&
          [switched,reload].every(s=>matches(s,target) && s.stored===target &&
            s.dark!==direct.dark && s.theme===(s.dark?'dark':'light'));
        rows.push({path,direct,switched,reload,pass});
      }
    }
  } finally { await chrome.close(); }
});
await writeResult('route-refresh.json',{origin:PREVIEW ?? 'local production simulator',rows});
const failed = rows.filter(row=>!row.pass);
console.log(rows.length,'direct loads, switches and refreshes. Failed paths',failed.map(row=>row.path));
if (failed.length || rows.length!==12) process.exitCode=1;
