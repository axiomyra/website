// Takes the pictures of the open source projects, and the sharing picture. Run: node shots.js   (needs ffmpeg and Edge)
// For some pictures only, name them: node shots.js double-drop share
const { execFileSync, spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..', 'projects'), OUT = path.join(__dirname, '..', 'website', 'media'), EDGE = path.join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe');
// button to press before the picture is taken
const PRESS = { 'flood-lab': '#go', 'neural-playground': '', 'route-planner': '#go', 'green-watch': '#v3', 'login-guard': '', 'ask-docs': '',
  'double-drop': '#jars button;#guess button:nth-child(10);#auto', 'key-to-2027': '', 'pause-cat': '', 'midnight-balls': '' };
// a still of Pause Cat is only random squares, so its picture tints the squares inside the cat
const TINT = `<!DOCTYPE html><style>body{margin:0;background:#2a0f1e}canvas{display:block;margin:auto}</style><canvas id=c width=1320 height=880></canvas><script type=module>import{catMask,paint}from'/pause-cat/shapes.js';const g=document.getElementById('c').getContext('2d'),o=document.createElement('canvas');o.width=1080;o.height=1920;const put=(m,n,x)=>{paint(o.getContext('2d'),m,n,1,1080,1920);g.imageSmoothingEnabled=false;g.drawImage(o,0,620,1080,1100,x,0,864,880)};const none=new Uint8Array(1e5);put(none,40,-636);put(none,90,1092);put(catMask(.4),6,228)</script>`;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript' }, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'axm-shots-'));
const share = () => fs.readFileSync(path.join(__dirname, 'share.html'), 'utf8').replace('<!--map-->', execFileSync('node', [path.join(__dirname, 'build.js'), 'map'], { encoding: 'utf8' }));
const server = http.createServer((q, s) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), n = u.slice(6), f = path.join(ROOT, u.replace(/\/$/, '/index.html'));
  if (u === '/wait') return setTimeout(() => { s.writeHead(204); s.end(); }, 20000); // holds the picture back while the project runs
  if (u === '/share') { s.writeHead(200, { 'Content-Type': 'text/html' }); return s.end(share()); }
  if (u === '/shot/pause-cat') { s.writeHead(200, { 'Content-Type': 'text/html' }); return s.end(TINT); }
  if (u.startsWith('/shot/') && n in PRESS) { s.writeHead(200, { 'Content-Type': 'text/html' }); return s.end(`<!DOCTYPE html><style>body{margin:0}iframe{width:1320px;height:880px;border:0;display:block}</style><iframe src="/${n}/" onload="setTimeout(()=>{const b='${PRESS[n]}';if(b)b.split(';').forEach((q,i)=>setTimeout(()=>this.contentDocument.querySelector(q).click(),i*1500))},300)"></iframe><img src="/wait" alt="">`); }
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(s);
});
const snap = (page, name, w, h, wide) => new Promise((ok, no) => {
  const png = path.join(tmp, name + '.png'), p = spawn(EDGE, ['--headless=new', `--user-data-dir=${path.join(tmp, name)}`, '--no-first-run', '--hide-scrollbars', '--enable-unsafe-swiftshader', `--window-size=${w},${h}`, '--timeout=35000', `--screenshot=${png}`, `http://127.0.0.1:${server.address().port}${page}`], { stdio: 'ignore' });
  const stop = setTimeout(() => p.kill(), 50000);
  p.on('exit', () => { clearTimeout(stop); try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', `scale=${wide}:-2`, '-q:v', '3', path.join(OUT, name + '.jpg')]); console.log(name + '.jpg', Math.round(fs.statSync(path.join(OUT, name + '.jpg')).size / 1024) + ' KB'); ok(); } catch (e) { no(e); } });
});
server.listen(0, '127.0.0.1', async () => {
  try { const only = process.argv.slice(2), n = Object.keys(PRESS).filter(x => !only.length || only.includes(x)); for (let i = 0; i < n.length; i += 3) await Promise.all(n.slice(i, i + 3).map(x => snap('/shot/' + x, x + '-page', 1320, 880, 960))); if (!only.length || only.includes('share')) await snap('/share', 'share', 1200, 630, 1200); } catch (e) { console.error(e.message); process.exitCode = 1; }
  server.close(); try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }); } catch {} // only the temporary folder made above
});
