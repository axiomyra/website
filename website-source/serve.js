// Opens the site locally at http://localhost:4173 . Run: node serve.js
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', 'website');
const TYPE = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json' };
http.createServer((q, s) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) { s.writeHead(404); return s.end('Not found'); }
  s.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s);
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));