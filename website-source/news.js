// Reads our public YouTube numbers into ../website/data/channel.json. Run: node news.js   (Node 18 or newer, no key needed)
// GitHub runs this every hour (see channel-numbers.yml). If a number cannot be read, the old file stays as it is.
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'website', 'data', 'channel.json');
const VIDEOS = ['NbEZzI3gUWc', 'BGHfqUNkBVU', 'mWb8O1_NYU8']; // the videos shown on the home page
const get = async (u, tries = 3) => { try { return await once(u); } catch (e) { if (tries < 2) throw e; await new Promise(r => setTimeout(r, 2000)); return get(u, tries - 1); } };
const once = async u => { const r = await fetch(u, { headers: { 'Accept-Language': 'en' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(u + ' gave ' + r.status); return r.text(); };
const number = (text, find, what) => { const m = text.match(find), n = m && +m[1].replace(/,/g, ''); if (!n) throw new Error('Could not read ' + what); return n; };
(async () => {
  const [about, popular] = // the second is YouTube's public feed of our most watched Shorts
    await Promise.all(['https://www.youtube.com/@axiomyra/about', 'https://www.youtube.com/feeds/videos.xml?playlist_id=UUPSydNiK68ByYsIsJGpOtfTPA'].map(u => get(u)));
  const data = {
    read: new Date().toISOString(),
    views: number(about, /"viewCountText":"([\d,]+) views"/, 'channel views'),
    videos: number(about, /"videoCountText":"([\d,]+) videos"/, 'number of videos'),
    top: Object.fromEntries(VIDEOS.map(v => [v, number(popular.split('<entry>').find(e => e.includes(`<yt:videoId>${v}</yt:videoId>`)) || '', /statistics views="(\d+)"/, 'views of ' + v)]))
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(data, null, 1) + '\n'); console.log(data);
})().catch(e => { console.error(e.message, e.cause ? String(e.cause) : ''); process.exitCode = 1; });
