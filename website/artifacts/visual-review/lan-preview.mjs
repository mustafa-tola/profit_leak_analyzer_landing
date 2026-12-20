import {startStaticServer} from '../../scripts/lib/vercel-static-server.mjs';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const {server} = await startStaticServer({root:resolve('dist'),config:JSON.parse(readFileSync('vercel.json','utf8'))});
server.prependListener('connection', socket => { if (!socket.remoteAddress.startsWith('192.168.3.')) socket.destroy(); });
server.close(()=>server.listen(54153,'192.168.3.100'));
