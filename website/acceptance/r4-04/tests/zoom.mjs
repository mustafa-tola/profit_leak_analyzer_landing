import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchChrome, sleep, withServer, writeResult, SCREENSHOTS } from './lib/cdp.mjs';

const results = [];
await withServer(async ({base}) => {
  for (const zoom of [2,4]) {
    const chrome = await launchChrome({zoom,extraArgs:['--window-size=1300,900','--force-device-scale-factor=1']});
    const {send,navigate,evaluate} = chrome;
    try {
      for (const prefix of ['','/ur','/urr']) {
        for (const path of ['','/industries','/privacy','/terms',...(prefix ? [] : ['/demo'])]) {
          const url = (prefix + path) || '/';
          await navigate(base + url);
          await sleep(450);
          for (const dark of [false,true]) {
            if (await evaluate("document.documentElement.classList.contains('dark')") !== dark) {
              await evaluate("document.querySelector('header [data-locale-ui=theme-toggle]').click()");
              await sleep(250);
            }
            const metrics = await evaluate(`(() => {
              const root = document.documentElement;
              const controls = [...document.querySelectorAll('header select,header button')]
                .map(el => el.getBoundingClientRect()).sort((a,b) => a.x - b.x);
              return {width:innerWidth, ratio:devicePixelRatio, dark:root.classList.contains('dark'),
                overflow:root.scrollWidth-root.clientWidth,
                clear:controls.length === 3 && controls.every((r,i) => r.width >= 44 && r.left >= 0 &&
                  r.right <= root.clientWidth && (!i || r.left >= controls[i-1].right))};
            })()`);
            results.push({url,zoom,...metrics,pass:metrics.ratio === zoom && metrics.dark === dark &&
              metrics.overflow === 0 && metrics.clear});
            if (!path && dark === (zoom === 4)) {
              const shot = await send('Page.captureScreenshot',{captureBeyondViewport:false});
              await writeFile(join(SCREENSHOTS,(prefix.slice(1)||'en')+'-zoom-'+zoom+'00.png'),Buffer.from(shot.data,'base64'));
            }
          }
        }
      }
    } finally { await chrome.close(); }
  }
});
await writeResult('zoom.json',results);
const failures = results.filter(r => !r.pass);
console.log(results.length,'checks, failures',failures.length,failures[0]);
if (failures.length) process.exitCode = 1;
