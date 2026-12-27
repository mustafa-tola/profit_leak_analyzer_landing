import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdtemp, mkdir, rm, writeFile, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const chrome = chromeCandidates.find((candidate) => existsSync(candidate));
if (!chrome) throw new Error('No Chrome/Edge binary found. Set CHROME_PATH to run localization checks.');

const profile = await mkdtemp(join(tmpdir(), 'marginovia-l10n-'));
const child = spawn(
  chrome,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--mute-audio',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: ['ignore', 'pipe', 'pipe'] },
);

let socketUrl = '';
let chromeStderr = '';
child.stderr.on('data', (chunk) => {
  const text = chunk.toString();
  chromeStderr += text;
  const match = text.match(/DevTools listening on (ws:\/\/\S+)/);
  if (match) socketUrl = match[1];
});
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const deadline = Date.now() + 25000;
while (!socketUrl && Date.now() < deadline && child.exitCode === null) await sleep(100);
if (!socketUrl) throw new Error(`Chrome did not expose a DevTools socket.\n${chromeStderr.slice(-2000)}`);

const socket = new WebSocket(socketUrl);
await new Promise((done, fail) => {
  socket.onopen = done;
  socket.onerror = fail;
});
let nextId = 0;
const pending = new Map();
const listeners = new Map();
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const task = pending.get(message.id);
    if (!task) return;
    pending.delete(message.id);
    if (message.error) task.reject(new Error(JSON.stringify(message.error)));
    else task.resolve(message.result);
    return;
  }
  for (const listener of listeners.get(message.method) ?? []) listener(message.params, message.sessionId);
};
const send = (method, params = {}, sessionId) =>
  new Promise((resolvePromise, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
const on = (method, listener) => listeners.set(method, [...(listeners.get(method) ?? []), listener]);

try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => send(method, params, sessionId);


  await s('Page.enable');
  await s('Runtime.enable');
  await s('Network.enable');
  await s('Network.setBlockedURLs',{urls:['https://*']});
  await s('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const evaluate = async expression => {
    const result = await s('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description);
    return result.result.value;
  };
  const base='http://127.0.0.1:5187';
  async function visit(path) {
    await s('Page.navigate',{url:base+path});
    for(let n=0;n<100;n++){
      if(await evaluate("document.querySelector('#review-tools select')?.value && location.pathname === "+JSON.stringify(path))) return;
      await sleep(150);
    }
    throw Error(await evaluate("document.body.innerText.slice(0,300) + document.querySelector('vite-error-overlay')?.shadowRoot?.textContent.slice(-600)"));
  }
  const evidence=[];
  const meta=JSON.parse(await readFile('review/metadata.json','utf8'));
  await mkdir('review/screens',{recursive:true});
  await visit('/');
  for(const code of ['ur','urr']){
    const copy=JSON.parse(await readFile('review/'+code+'.json','utf8'));
    await evaluate(`{const el=document.querySelector('#review-tools select'); el.value='${code}';el.dispatchEvent(new Event('change',{bubbles:true}));}`);
    await sleep(150);
    assert(await evaluate('document.body.innerText.includes('+JSON.stringify(copy['brand.heroHeading'])+')'));
    for(const path of ['/','/industries','/privacy','/terms','/demo','/missing']){
      await visit(path);
      await sleep(450);
      for(const width of [390,768,1280]){
        const height=width===390?844:width===768?1024:900;
        await s('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width===390});
        for(const dark of [false,true]){
          await evaluate("if(document.documentElement.classList.contains('dark')!=="+dark+")document.querySelector('#review-tools button').click()");
          await sleep(350);
          const state=await evaluate(`(async()=>{
            await document.fonts.ready;
            const root=document.documentElement,h=document.querySelector('h1');
            const visible=[...document.querySelectorAll('h1,h2,h3,p,button,a,th,td,summary,label,span')].filter(el=>el.clientWidth && el.innerText.trim() && !el.closest('#review-tools,.sr-only') && !el.matches('.sr-only'));
            const clips=visible.filter(el=>el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+3 && getComputedStyle(el).overflowY==='hidden').map(el=>[el.tagName,el.innerText.slice(0,40),el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]);
            return {lang:root.lang,dir:getComputedStyle(root).direction,heading:h?.innerText,align:h&&getComputedStyle(h).textAlign,
              dark:root.classList.contains('dark'),locale:document.querySelector('#review-tools select').value,
              overflow:Math.max(0,root.scrollWidth-root.clientWidth),clips,bodyFont:getComputedStyle(document.querySelector('main p')||h||root).fontFamily,
              untranslated:['Weight surcharge without weight evidence','Settlement delay','Payout variance','Unexpected return fee','Unsupported surcharge'].filter(s=>document.body.innerText.includes(s)),
              minPx:Math.min(...visible.map(el=>parseFloat(getComputedStyle(el).fontSize))),title:document.title};
          })()`);
          const key=path==='/missing'?'404':path;
          assert.equal(state.title,meta[key+'.title'][code==='ur'?0:1]);
          if(path==='/demo') {
            const summary=await evaluate("document.querySelector('#sample-summary').innerText");
            for(const value of ['PKR 3,520,640','PKR 2,846,300','PKR 674,340','PKR 38,240',copy['demo.summaryLabels[1]'],copy['demo.provisionalHint']]) {
              assert(summary.includes(value),value);
            }
          }
          const row={code,path,width,expectedTheme:dark?'dark':'light',...state};
          evidence.push(row);
          if(path==='/' || path==='/demo'){
            const shot=await s('Page.captureScreenshot',{format:'png'});
            await writeFile('review/screens/'+code+'-'+(path==='/'?'home':'demo')+'-'+width+'-'+(dark?'dark':'light')+'.png',Buffer.from(shot.data,'base64'));
          }
          if(state.locale!==code||state.dark!==dark||state.dir!==(code==='ur'?'rtl':'ltr')||!state.heading||state.overflow>1||state.clips.length)console.log(JSON.stringify(row).slice(0,360));
        }
      }
    }
    await visit('/');
  }
  await writeFile('review/browser.json',JSON.stringify(evidence,null,2)+'\n');
  console.log(evidence.length+' cases recorded');
  assert.equal(evidence.length,72);
  for (const row of evidence) {
    assert.equal(row.locale,row.code);
    assert.equal(row.lang,row.code==='ur'?'ur-PK':'ur-Latn-PK');
    assert.equal(row.dir,row.code==='ur'?'rtl':'ltr');
    assert.equal(row.dark,row.expectedTheme==='dark');
    assert.equal(row.align,'start');
    assert(row.heading && row.title && row.minPx>=12);
    assert(row.code==='ur' ? /[\u0600-\u06ff]/.test(row.heading) : !/[\u0600-\u06ff]/.test(row.heading));
    assert.equal(row.overflow,0);
    assert.deepEqual(row.untranslated,[]);
    assert.deepEqual(row.clips,[]);
  }
} finally {
  child.kill();
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
