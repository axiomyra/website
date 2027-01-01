// Updates github.com/axiomyra/website in one commit. Run: node github.js "what changed"   Needs: gh auth login
// It adds and changes files only. It never deletes any.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), REPO = 'repos/axiomyra/website', WHO = { name: 'Axiomyra', email: 'axiomyra@users.noreply.github.com' };
const gh = (args, body) => JSON.parse(execFileSync('gh', ['api', ...args, ...(body ? ['--input', '-'] : [])], { input: body ? JSON.stringify(body) : undefined, encoding: 'utf8', maxBuffer: 1e8 }));
const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
const list = [['README.md', 'website-source/README.md'], ...['build.js', 'serve.js', 'media.js', 'shots.js', 'share.html', 'github.js', 'news.js', 'channel-numbers.yml'].map(f => ['website-source/' + f, 'website-source/' + f]), ['.github/workflows/channel-numbers.yml', 'website-source/channel-numbers.yml'], ...walk('website').filter(f => f !== 'website/data/channel.json').map(f => [f, f])]; // channel.json is left out: the GitHub Action keeps a newer copy there
const sha = b => crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const branch = gh([REPO]).default_branch, head = gh([`${REPO}/git/ref/heads/${branch}`]).object.sha, base = gh([`${REPO}/git/commits/${head}`]).tree.sha;
const have = Object.fromEntries(gh([`${REPO}/git/trees/${base}?recursive=1`]).tree.map(t => [t.path, t.sha]));
const tree = list.map(([to, from]) => [to, fs.readFileSync(path.join(ROOT, from))]).filter(([to, b]) => have[to] !== sha(b)).map(([to, b]) => ({ path: to, mode: '100644', type: 'blob', sha: gh(['-X', 'POST', `${REPO}/git/blobs`], { content: b.toString('base64'), encoding: 'base64' }).sha }));
if (!tree.length) { console.log('GitHub already matches.'); process.exit(); }
const t = gh(['-X', 'POST', `${REPO}/git/trees`], { base_tree: base, tree }).sha;
const c = gh(['-X', 'POST', `${REPO}/git/commits`], { message: process.argv[2] || 'Update website', tree: t, parents: [head], author: WHO, committer: WHO }).sha;
gh(['-X', 'PATCH', `${REPO}/git/refs/heads/${branch}`], { sha: c });
console.log('Commit', c, '\n' + tree.map(x => x.path).join('\n'));
