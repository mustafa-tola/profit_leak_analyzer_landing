import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchChrome, sleep, withServer, SCREENSHOTS, writeResult } from './lib/cdp.mjs';

// Read actual screenshot pixels, independently of layout and the hit-test tree.
async function inspectPaint(data) {
  const image = new Image();
  image.src = 'data:image/png;base64,' + data;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image,0,0);
  const scale = image.width / innerWidth;
  const header = document.querySelector('header');
  const actions = [...header.querySelectorAll('a,select,button')].filter(el => el.offsetWidth);
  const painted = actions.map(el => {
    const r = el.getBoundingClientRect();
    const name = el.dataset.localeUi || el.getAttribute('href');
    // Exclude control borders, focus rings, globe and native select arrow.
    const dx = el.matches('select') ? 34 : el.matches('button') ? 8 : 3;
    const dy = Math.min(6, r.height/5);
    const pixels = ctx.getImageData((r.left+dx)*scale,(r.top+dy)*scale,
      Math.max(1,(r.width-2*dx)*scale),Math.max(1,(r.height-2*dy)*scale)).data;
    let min = 255, max = 0;
    for (let i=0;i<pixels.length;i+=4) {
      const value = (pixels[i]+pixels[i+1]+pixels[i+2])/3;
      min = Math.min(min,value);
      max = Math.max(max,value);
    }
    const x = r.left + r.width/2, y = r.top + r.height/2;
    const hit = el.contains(document.elementFromPoint(x,y));
    const visible = el.checkVisibility({opacityProperty:true,visibilityProperty:true});
    return {name,x,y,hit,visible,range:Math.round(max-min),ok:visible && hit && max-min>55 &&
      !el.matches(':disabled') && r.left>=0 && r.right<=document.documentElement.clientWidth &&
      r.top>=0 && r.bottom<=header.offsetHeight};
  });
  const root = document.documentElement;
  const filter = getComputedStyle(header).backdropFilter;
  const names = painted.map(a=>a.name);
  const expectedCount = innerWidth>=1280 ? 8 : innerWidth>=768 ? 5 : 4;
  const pass = painted.length===expectedCount && painted.every(a=>a.ok) &&
    names.includes('language') && names.includes('theme-toggle') &&
    root.scrollWidth<=root.clientWidth && (innerWidth<768 || filter==='none');
  return {painted,filter,pass};
}

const results = [];
const paths = {en:'/',ur:'/ur',urr:'/urr'};
await mkdir(SCREENSHOTS,{recursive:true});
await withServer(async ({base}) => {
  // Exercise the owner's actual URL when requested, otherwise a disposable server.
  const origin = process.argv.includes('--owner') ? 'http://127.0.0.1:5195' : base;
  const chrome = await launchChrome();
  const {send,evaluate,navigate} = chrome;
  async function key(code,windowsVirtualKeyCode) {
    for (const type of ['keyDown','keyUp']) {
      await send('Input.dispatchKeyEvent',{type,key:code,code,windowsVirtualKeyCode});
    }
  }
  const read = () => evaluate(`({
    path:location.pathname,lang:document.querySelector('header select')?.value,
    dir:document.documentElement.dir,dark:document.documentElement.classList.contains('dark'),
    saved:localStorage.getItem('marginovia.locale'),theme:localStorage.getItem('marginovia.theme')
  })`);
  async function capture(width,filename) {
    const {data} = await send('Page.captureScreenshot',{clip:{x:0,y:0,width,height:78,scale:1}});
    await writeFile(join(SCREENSHOTS,filename+'.png'),Buffer.from(data,'base64'));
    return evaluate('('+inspectPaint.toString()+')('+JSON.stringify(data)+')');
  }
  try {
    for (const width of [1536,390,768,1024,1280,1440,1920]) {
      const deviceScaleFactor = width===1536 ? 1.25 : 1;
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,mobile:width===390,deviceScaleFactor});
      for (const language of Object.keys(paths)) {
        for (const dark of [false,true]) {
          const filename = language+'-'+width+'-'+(dark?'dark':'light');
          await navigate(origin+paths[language]);
          await sleep(420);
          if ((await read()).dark!==dark) {
            await evaluate("document.querySelector('header [data-locale-ui=theme-toggle]').click()");
            await sleep(300);
          }
          const before = await read();
          const shot = await capture(width,filename);
          if (width===1536 && language==='en' && !dark) {
            // Recreate the reported blank region without affecting DOM boxes or hit tests.
            await evaluate(`document.body.insertAdjacentHTML('beforeend',
              '<div id="mask" style="position:fixed;inset:0 0 0 819.2px;z-index:9999;pointer-events:none;background:white"></div>')`);
            const masked = await capture(width,'simulated-cutoff');
            await evaluate("document.getElementById('mask').remove()");
            const missing = masked.painted.filter(a=>['theme-toggle','language'].includes(a.name));
            await writeResult('negative-control.json',masked);
            if (missing.length!==2 || missing.some(a=>!a.hit || !a.visible || a.range>0) || masked.pass)
              throw new Error('Paint test missed the simulated cutoff');
          }
          const button = shot.painted.find(a=>a.name==='theme-toggle');
          if (!button) throw new Error('Missing theme control at '+filename);
          for (const type of ['mousePressed','mouseReleased']) {
            await send('Input.dispatchMouseEvent',{type,x:button.x,y:button.y,button:'left',clickCount:1});
          }
          await sleep(230);
          const changed = await read();
          // Shift+Tab from the clicked theme button to the native language control.
          for (const type of ['keyDown','keyUp']) {
            await send('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});
          }
          const focused = await evaluate("document.activeElement.id==='language-select'");
          const next = {en:'ur',ur:'urr',urr:'en'}[language];
          if (language==='urr') await key('Home',36);
          else await key('ArrowDown',40);
          await sleep(500);
          const switched = await read();
          await navigate(origin+switched.path);
          await sleep(400);
          const reload = await read();
          const pass = shot.pass && focused && before.lang===language && before.dark===dark &&
            before.dir===(language==='ur'?'rtl':'ltr') && changed.dark!==dark &&
            [switched,reload].every(s=>s.lang===next && s.saved===next && s.path===paths[next] &&
              s.dark===!dark && s.theme===(dark?'light':'dark') && s.dir===(next==='ur'?'rtl':'ltr'));
          results.push({filename,deviceScaleFactor,before,changed,focused,switched,reload,shot,pass});
          await writeResult('header-painted.json',results);
          if (!pass) console.error('Failed',filename);
        }
      }
    }
  } finally { await chrome.close(); }
});
console.log(results.length,'paint and interaction checks, failures',results.filter(r=>!r.pass).length);
if (results.some(r=>!r.pass)) process.exitCode=1;
