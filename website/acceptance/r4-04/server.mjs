// Serve the actual production output through the shared vercel.json simulator.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer } from '../../scripts/lib/vercel-static-server.mjs';

export const DIST_DIR = fileURLToPath(new URL('../../dist/', import.meta.url));
export async function startServer({port = 0} = {}) {
  const config = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url),'utf8'));
  const {server,base} = await startStaticServer({root:DIST_DIR,config,port});
  return {server,base,close:()=>new Promise(done=>server.close(done))};
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {base} = await startServer({port:Number(process.env.PORT ?? 5195)});
  console.log('Production build simulation on',base);
}
