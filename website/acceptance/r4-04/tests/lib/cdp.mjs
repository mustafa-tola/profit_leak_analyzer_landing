/**
 * Shared Chrome DevTools Protocol helper for the R4-04 local acceptance tests.
 * Keeps the repo's existing CDP style: Node WebSocket, one attached target,
 * loopback HTTP only, external HTTPS blocked, no test dependencies.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
export const ARTIFACTS = join(ROOT, 'artifacts', 'r4-07.1');
export const PREVIEW = process.env.VERCEL_PREVIEW_ORIGIN;
if (PREVIEW && !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(PREVIEW)) {
  throw new Error('Expected a Vercel preview origin without a trailing slash');
}
export const RESULTS = join(ARTIFACTS, PREVIEW ? 'preview' : 'results');
export const SCREENSHOTS = join(ARTIFACTS, 'screenshots');

export const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);

export const CHROME = CHROME_CANDIDATES.find((candidate) => existsSync(candidate));
if (!CHROME) throw new Error('No Chrome/Edge binary found. Set CHROME_PATH to run R4-04 checks.');

export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

export async function writeResult(name, payload) {
  await mkdir(RESULTS, { recursive: true });
  await writeFile(join(RESULTS, name), JSON.stringify(payload, null, 2) + '\n', 'utf8');
}

export class Cdp {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = new Map();
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const task = this.pending.get(message.id);
        if (!task) return;
        this.pending.delete(message.id);
        if (message.error) task.reject(new Error(JSON.stringify(message.error)));
        else task.resolve(message.result);
        return;
      }
      for (const listener of this.listeners.get(message.method) ?? []) {
        listener(message.params, message.sessionId);
      }
    };
  }

  send(method, params = {}, sessionId) {
    return new Promise((resolvePromise, reject) => {
      const id = ++this.nextId;
      this.pending.set(id, { resolve: resolvePromise, reject });
      this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  on(method, listener) {
    this.listeners.set(method, [...(this.listeners.get(method) ?? []), listener]);
  }
}

export async function launchChrome({ extraArgs = [], zoom = 1 } = {}) {
  const profile = await mkdtemp(join(tmpdir(), 'marginovia-r404-'));
  if (zoom !== 1) {
    await mkdir(join(profile, 'Default'));
    const level = Math.log(zoom) / Math.log(1.2);
    await writeFile(join(profile, 'Default', 'Preferences'), JSON.stringify({
      partition: { default_zoom_level: { x: level } }
    }));
  }
  const child = spawn(
    CHROME,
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
      ...extraArgs,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );

  let socketUrl = '';
  let stderr = '';
  child.stderr.on('data', (chunk) => {
    const text = chunk.toString();
    stderr += text;
    const match = text.match(/DevTools listening on (ws:\/\/\S+)/);
    if (match) socketUrl = match[1];
  });

  const deadline = Date.now() + 30000;
  while (!socketUrl && Date.now() < deadline && child.exitCode === null) await sleep(100);
  if (!socketUrl) {
    child.kill();
    await rm(profile, { recursive: true, force: true }).catch(() => undefined);
    throw new Error(`Chrome did not expose a DevTools socket.\n${stderr.slice(-2000)}`);
  }

  const socket = new WebSocket(socketUrl);
  await new Promise((done, fail) => {
    socket.onopen = done;
    socket.onerror = () => fail(new Error('Could not open the DevTools socket.'));
  });
  const cdp = new Cdp(socket);
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params = {}) => cdp.send(method, params, sessionId);

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.setBlockedURLs', { urls: PREVIEW ? ['https://fonts.*'] : ['https://*'] });

  const loadWaiters = [];
  cdp.on('Page.loadEventFired', (_params, eventSession) => {
    if (eventSession !== sessionId) return;
    for (const done of loadWaiters.splice(0)) done();
  });

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result.value;
  };

  const navigate = async (url, { waitForLoad = true } = {}) => {
    const loaded = new Promise((done) => loadWaiters.push(done));
    await send('Page.navigate', { url });
    if (waitForLoad) await loaded;
  };

  const close = async () => {
    child.kill();
    socket.close();
    await rm(profile, { recursive: true, force: true }).catch(() => undefined);
  };

  return { cdp, send, evaluate, navigate, close, targetId, sessionId };
}

export async function withServer(work) {
  if (PREVIEW) return work({base:PREVIEW});
  const { startServer } = await import('../../server.mjs');
  const instance = await startServer();
  try {
    return await work(instance);
  } finally {
    await instance.close();
  }
}
