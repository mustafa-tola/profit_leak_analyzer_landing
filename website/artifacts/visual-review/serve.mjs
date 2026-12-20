import {startStaticServer} from '../../scripts/lib/vercel-static-server.mjs';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const {base} = await startStaticServer({root:resolve('dist'),config:JSON.parse(readFileSync('vercel.json','utf8'))});
console.log(base);
