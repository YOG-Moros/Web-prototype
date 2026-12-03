/* Run with Node.js. No package installation is required. */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const ROOT = __dirname;
const HOST = '127.0.0.1';
const PORT = Number(process.env.PROTOTYPE_PORT || 8891);
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.md':'text/plain; charset=utf-8'};
const server = http.createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, {'Allow':'GET, HEAD'}).end(); return; }
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname === '/__prototype_health') {
      res.writeHead(200, {'Content-Type':'text/plain; charset=utf-8'}).end('js-tcm-web-prototype'); return;
    }
    if (pathname.split(/[\\/]/).some(part => part.startsWith('.'))) { res.writeHead(403).end('Forbidden'); return; }
    const name = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
    const file = path.resolve(ROOT, '.' + name);
    if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403).end('Forbidden'); return; }
    const real = await fsp.realpath(file);
    if (!real.startsWith(ROOT + path.sep)) { res.writeHead(403).end('Forbidden'); return; }
    const stat = await fsp.stat(real);
    if (!stat.isFile()) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, {'Content-Type': MIME[path.extname(real).toLowerCase()] || 'application/octet-stream', 'Content-Length':stat.size, 'Cache-Control':'no-cache'});
    if (req.method === 'HEAD') res.end(); else fs.createReadStream(real).pipe(res);
  } catch { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}).end('Not found'); }
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(PORT, HOST, () => console.log(`手机端原型：http://${HOST}:${PORT}/#/mobile/09`));
