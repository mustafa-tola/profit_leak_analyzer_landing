import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchChrome, sleep, withServer, writeResult, SCREENSHOTS } from './lib/cdp.mjs';

const checks = [];
function inspect() {
  const header = document.querySelector('header');
  const language = header.querySelector('select');
  const theme = header.querySelector('[data-locale-ui="theme-toggle"]');
  const boxes = [...header.querySelectorAll('a,select,button')]
    .map(el => el.getBoundingClientRect()).filter(r => r.width);
  const clear = boxes.every((r,i) => r.left >= 0 && r.right <= document.documentElement.clientWidth &&
    r.top >= 0 && r.bottom <= header.offsetHeight &&
    boxes.slice(i+1).every(b => b.left >= r.right || b.right <= r.left || b.top >= r.bottom || b.bottom <= r.top));
  const controls = [language,theme].map(el => el.getBoundingClientRect());
  const unique = [...document.querySelectorAll('header,footer')]
    .reduce((n,root) => n + root.querySelectorAll('select,[data-locale-ui="theme-toggle"]').length,0) === 2;
  return {
    clear, unique, language: language.value, dark: document.documentElement.classList.contains('dark'),
    rtl: controls[0].left > controls[1].left,
    targets: controls.every((r,i) => {
      const el = [language,theme][i];
      return r.height >= 44 && r.width >= 44 && !el.matches(':disabled') &&
        el.checkVisibility({opacityProperty:true,visibilityProperty:true}) &&
        el.contains(document.elementFromPoint(r.x + r.width/2,r.y + r.height/2));
    }),
    positions: boxes.map(r => [r.x,r.y,r.width,r.height])
  };
}

await withServer(async ({base}) => {
  const chrome = await launchChrome();
  const {send,evaluate,navigate} = chrome;
  const read = () => evaluate('(' + inspect.toString() + ')()');
  async function press(key, code, windowsVirtualKeyCode) {
    for (const type of ['keyDown','keyUp']) {
      await send('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode});
    }
    await sleep(180);
  }
  try {
    for (const language of ['en','ur','urr']) {
      const url = base + '/' + (language === 'en' ? '' : language);
      await navigate(url);
      await sleep(500);
      for (const width of [1920,1440,1280,1024,768,640,390,320]) {
        const height = width === 320 ? 225 : width === 640 ? 450 : 900;
        await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
        await sleep(200);
        const before = await read();
        await evaluate("document.querySelector('header select').focus()");
        await press('Tab','Tab',9);
        const focus = await evaluate("document.activeElement.dataset.localeUi === 'theme-toggle'");
        await press(' ','Space',32);
        const after = await read();
        const stable = JSON.stringify(before.positions) === JSON.stringify(after.positions);
        const pass = stable && focus && before.dark !== after.dark && [before,after].every(s =>
          s.clear && s.unique && s.targets && s.language === language && s.rtl === (language === 'ur'));
        checks.push({language,width,height,focus,stable,before,after,pass});
        if (height < 900) {
          const shot = await send('Page.captureScreenshot',{captureBeyondViewport:false});
          await writeFile(join(SCREENSHOTS,language+'-reflow-'+width+'.png'),Buffer.from(shot.data,'base64'));
        }
      }
      const expected = (await read()).dark;
      await navigate(url);
      await sleep(500);
      const state = await read();
      const {nodes} = await send('Accessibility.getFullAXTree');
      const controls = nodes.filter(n => ['combobox','button'].includes(n.role.value))
        .slice(0,3).map(n => [n.role.value,n.name?.value]);
      checks.push({language,expected,controls,pass:state.dark === expected && state.language === language &&
        controls.length === 3 && controls.every(c => c[1])});
    }
  } finally { await chrome.close(); }
});
await writeResult('header.json',checks);
const failures = checks.filter(c => !c.pass);
console.log(checks.length,'checks, failures',failures.map(c => [c.language,c.width]));
if (failures.length) process.exitCode = 1;
await import('./header-painted.mjs');
