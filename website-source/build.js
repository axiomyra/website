// Writes the five pages into ../website. Run: node build.js
// Shared header, footer and social links live here. Styles and scripts are edited directly in ../website/css and ../website/js.
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'website');
const THREE = '<script defer src="https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"></script>';
const MARK = '<path d="M16 84L50 18L84 84" fill="none" stroke="currentColor" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><circle cx="50" cy="70" r="10" fill="#E6261F"/>';
const SOCIAL = [
  ['LinkedIn', 'https://www.linkedin.com/company/axiomyra', 'M4 9h3.6v11.5H4zM5.8 3.4a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zM10 9h3.4v1.6h.1c.5-.9 1.7-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3h-3.6v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H10z'],
  ['Instagram', 'https://www.instagram.com/axiomyra/', 'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.500v-9A5.5 5.5 0 0 1 7.500 2zm0 2A3.500 3.500 0 0 0 4 7.500v9A3.500 3.500 0 0 0 7.500 20h9a3.500 3.500 0 0 0 3.500-3.500v-9A3.500 3.500 0 0 0 16.500 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.200-3.400a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400z'],
  ['Facebook', 'https://www.facebook.com/profile.php?id=61597615477978', 'M13.500 22v-8h2.700l.5-3.300h-3.200V8.600c0-1 .5-1.800 1.900-1.800h1.500V4a18 18 0 0 0-2.600-.2c-2.700 0-4.400 1.600-4.400 4.600v2.300H7V14h2.900v8z'],
  ['YouTube', 'https://www.youtube.com/@axiomyra', 'M5 5h14a3.500 3.500 0 0 1 3.500 3.500v7A3.500 3.500 0 0 1 19 19H5a3.500 3.500 0 0 1-3.500-3.500v-7A3.500 3.500 0 0 1 5 5zm5 3.600v6.800l6-3.400z'],
  ['X', 'https://x.com/axiomyra', 'M18.244 2.250h3.308l-7.227 8.260 8.502 11.240H16.170l-5.214-6.817L4.990 21.750H1.680l7.730-8.835L1.254 2.250H8.080l4.713 6.231zm-1.161 17.520h1.833L7.084 4.126H5.117z']];
const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
const NAV = [['services', 'Services'], ['work', 'Portfolio'], ['about', 'About']];

const GROUPS = [
  ['ai', 'AI, data and GeoAI', 'Turn what you already know into answers, predictions and maps.', 'Data or machine learning', [
    ['Artificial intelligence and machine learning', 'Chatbots, assistants, computer vision and models trained on your own data.'],
    ['Data science and analytics', 'Dashboards, forecasts and clear reports from scattered spreadsheets and systems.'],
    ['GIS, remote sensing and GeoAI', 'Maps, satellite image analysis and change detection for land, cities and farming.'],
    ['Research and development', 'Prototypes and feasibility studies for ideas nobody has built yet.']]],
  ['software', 'Software and products', 'From first sketch to an app your customers use every day.', 'Website or mobile app', [
    ['Software development', 'Custom systems, APIs and automation that fit the way you work.'],
    ['Web and app development', 'Business websites, online stores, and Android and iPhone apps.'],
    ['Game development and 3D animation', 'Games, product visuals and interactive 3D like the one on our home page.'],
    ['Quality assurance and testing', 'Testing on real devices, so problems are found before your customers find them.']]],
  ['cloud', 'Cloud, networks and security', 'Systems that stay online, stay fast and stay protected.', 'Cloud or networks', [
    ['Cloud computing and DevOps', 'Cloud setup, automated releases, backups and cost control.'],
    ['Networking and IT infrastructure', 'Office networks, servers and the equipment that connects your people.'],
    ['Cybersecurity', 'Security testing, monitoring and practical fixes for websites and systems.'],
    ['Technical support and operations', 'Someone to call when something breaks, and checks that stop it breaking.']]],
  ['design', 'Design and content', 'Make people notice you, then make it easy for them to stay.', 'Design or video', [
    ['UI/UX and graphic design', 'Logos, brand systems, app screens and print that all belong together.'],
    ['Content creation and video production', 'Scripts, filming, editing and motion graphics for every platform.']]],
  ['growth', 'Growth and clients', 'Bring the right people in and look after them well.', 'Digital marketing', [
    ['Digital marketing', 'Social media, search and paid campaigns with results you can see.'],
    ['Sales and business development', 'Market research, proposals and outreach to new customers.'],
    ['Customer support and client relations', 'Friendly, trained people answering your customers by chat and email.']]],
  ['business', 'Business operations', 'The work behind the work, handled for you.', 'Something else', [
    ['Management and administration', 'Scheduling, records and day-to-day coordination.'],
    ['Project management', 'Plans, budgets and milestones for IT, engineering and construction projects.'],
    ['Finance and accounts', 'Bookkeeping, invoicing and financial reports.'],
    ['Human resources', 'Hiring support, staff records and onboarding.'],
    ['Training and documentation', 'Manuals, courses and workshops your team will use.']]]];
const COUNT = GROUPS.reduce((n, g) => n + g[4].length, 0);
if (COUNT !== 22) throw new Error('Expected 22 departments, found ' + COUNT);

// The metro map: one line for each area, one station for each department, all meeting at one hub.
// Colour, text colour on it, short name, and the corners of the line (the hub is 0,0; y goes up). js/hero.js builds the 3D map from the same numbers.
const LINE = {
  ai: ['#E6261F', '#fff', 'AI and data', [[0, 0], [1.6, 1.6], [5, 1.6]]],
  software: ['#0A5CFF', '#fff', 'Software', [[0, 0], [2.3, 0], [3.2, -.9], [5, -.9]]],
  cloud: ['#00A05A', '#111', 'Cloud', [[0, 0], [2.5, -2.5], [5, -2.5]]],
  design: ['#FFB400', '#111', 'Design', [[0, 0], [0, 1.5], [-1.3, 2.8], [-3.4, 2.8]]],
  growth: ['#FF7DB8', '#111', 'Growth', [[0, 0], [-2, 0], [-3, 1], [-5, 1]]],
  business: ['#111111', '#fff', 'Operations', [[0, 0], [-1.7, -1.7], [-5, -1.7]]] };
const along = (pts, d) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === pts.length - 2) return a.map((v, k) => +(v + (b[k] - v) * Math.min(1, d / l)).toFixed(3)); d -= l; } };
const long = pts => pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const MAP = GROUPS.map(g => { const [c, on, name, pts] = LINE[g[0]], n = g[4].length, all = long(pts), first = 1.35; return { id: g[0], c, on, name, say: g[2], pts, stops: g[4].map((_, i) => along(pts, first + (all - first) * i / (n - 1))) }; });
const flat = cls => `<svg class="${cls}" viewBox="-6 -3.7 12 7.4" aria-hidden="true">${MAP.map(l => `<path d="M${l.pts.map(p => p[0] + ' ' + -p[1]).join('L')}" fill="none" stroke="${l.c}" stroke-width=".34" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}${MAP.map(l => l.stops.map(p => `<circle cx="${p[0]}" cy="${-p[1]}" r=".2" fill="#fff" stroke="#111" stroke-width=".1"/>`).join('')).join('')}<circle r=".78" fill="#fff" stroke="#111" stroke-width=".18"/><path d="M-.36 .3L0-.4L.36 .3" fill="none" stroke="#111" stroke-width=".15" stroke-linejoin="round" stroke-linecap="round"/><circle cy=".17" r=".12" fill="#E6261F"/></svg>`;
const tone = g => `style="--c:${LINE[g[0]][0]};--on:${LINE[g[0]][1]};--n:${g[4].length}"`;
if (process.argv[2] === 'map') { fs.writeSync(1, flat('map')); process.exit(); } // shots.js uses this for the sharing picture

const A = s => `<svg class="art" viewBox="0 0 400 300" aria-hidden="true">${s}</svg>`;
const WORKS = [
  ['assistant', 'Clinic booking assistant', 'AI and chatbots', 'Answers patients and books their visit.', A('<rect width="400" height="300" fill="#FF7DB8"/><circle cx="330" cy="40" r="120" fill="#FF9AC8"/><rect x="50" y="52" width="220" height="62" rx="31" fill="#FFFFFF"/><path d="M50 84v44l34-18z" fill="#FFFFFF"/><rect x="78" y="76" width="140" height="12" rx="6" fill="#C9C9C9"/><rect x="150" y="134" width="200" height="58" rx="29" fill="#FFB400"/><path d="M350 164v42l-32-18z" fill="#FFB400"/><rect x="178" y="157" width="120" height="12" rx="6" fill="#111111"/><rect x="50" y="212" width="130" height="56" rx="28" fill="#FFFFFF"/><path d="M50 240v42l30-18z" fill="#FFFFFF"/><circle cx="88" cy="240" r="7" fill="#FF7DB8"/><circle cx="115" cy="240" r="7" fill="#FF7DB8"/><circle cx="142" cy="240" r="7" fill="#FF7DB8"/>')],
  ['shop', '3D product page', 'Web and 3D', 'Turn the lamp, change its colour and switch it on.', A('<rect width="400" height="300" fill="#FFB400"/><path d="M262 108L400 300H110z" fill="#FFF1C9" opacity=".75"/><ellipse cx="150" cy="262" rx="92" ry="14" fill="#D99500"/><path d="M150 252L92 152L222 82" fill="none" stroke="#111111" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M88 250a62 18 0 0 1 124 0v10H88z" fill="#111111"/><path d="M212 48l34 18 62 62-112 24-8-74z" fill="#111111"/><path d="M212 48l34 18 20 20-72 15-6-23z" fill="#333333"/><ellipse cx="252" cy="141" rx="57" ry="14" transform="rotate(-12 252 141)" fill="#FFF3D6"/>')],
  ['land', 'Land change map', 'GIS and GeoAI', 'Compare two years and see where the city grew.', A('<rect width="400" height="300" fill="#A7B56A"/><path d="M0 0h190c-10 70-90 60-100 120S20 190 0 190z" fill="#3E7A4C"/><path d="M400 300V190c-60-10-80 40-130 50s-50 40-50 60z" fill="#3E7A4C"/><path d="M0 235c90-50 130 20 210-40S320 110 400 120" fill="none" stroke="#2C6FA8" stroke-width="26"/><g fill="#FFFFFF"><path d="M222 40h34v34h-34zM264 30h42v44h-42zM314 44h30v30h-30zM230 82h26v30h-26zM264 82h34v34h-34zM306 82h44v24h-44z"/></g><path d="M200 0v300" stroke="#111111" stroke-width="6"/><circle cx="200" cy="150" r="24" fill="#111111"/><path d="M194 140l-9 10 9 10M206 140l9 10-9 10" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')],
  ['phishing', 'Spot the fake email', 'Cybersecurity training', 'A quick exercise that teaches staff what to check.', A('<rect width="400" height="300" fill="#E6261F"/><circle cx="70" cy="280" r="130" fill="#C41A14"/><rect x="70" y="76" width="260" height="170" rx="14" fill="#FFFFFF"/><path d="M76 84l124 94L324 84" fill="none" stroke="#C9C9C9" stroke-width="8" stroke-linejoin="round"/><path d="M200 120V20" stroke="#111111" stroke-width="7"/><path d="M200 118v54a30 30 0 0 1-60 0v-14l-16 18m16-18l16 16" fill="none" stroke="#111111" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')],
  ['game', 'Ring Runner', 'Game development', 'One button, two lanes, and it gets faster.', A('<rect width="400" height="300" fill="#111111"/><circle cx="200" cy="150" r="118" fill="none" stroke="#4A4A4A" stroke-width="5"/><circle cx="200" cy="150" r="76" fill="none" stroke="#4A4A4A" stroke-width="5"/><path d="M96 94A118 118 0 0 1 222 34" fill="none" stroke="#8A8A8A" stroke-width="20" stroke-linecap="round" opacity=".5"/><circle cx="222" cy="34" r="17" fill="#FFFFFF"/><rect x="296" y="112" width="36" height="36" rx="8" fill="#FF4A3D" transform="rotate(12 314 130)"/><circle cx="262" cy="196" r="12" fill="#00C46F"/><circle cx="130" cy="180" r="12" fill="#00C46F"/><rect x="180" y="250" width="34" height="34" rx="8" fill="#FF4A3D"/>')],
  ['brand', 'Axiomyra brand and film', 'Branding and video', 'Our own logo, colours and launch teaser.', A('<rect width="400" height="300" fill="#EEEDFE"/><g transform="translate(18 32) skewY(-8)"><rect x="44" y="90" width="230" height="140" rx="14" fill="#9C95F0"/><rect x="66" y="74" width="230" height="140" rx="14" fill="#5DCAA5"/><rect x="88" y="58" width="230" height="140" rx="14" fill="#26215C"/><path d="M166 166l36-70 36 70" fill="none" stroke="#EEEDFE" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="202" cy="152" r="11" fill="#5DCAA5"/></g>')]];

// id, name, kind, text. The first four are games and visual experiments, the rest are tools.
const LAB = [
  ['key-to-2027', 'The key to 2027', '3D and web', 'A 3D lock, cut open. Change the key and see which pin blocks it.'],
  ['midnight-balls', 'Midnight Balls', 'Simulation', 'One ball keeps splitting inside a clock until the glass breaks.'],
  ['double-drop', 'Double Drop', 'Simulation game', 'Every drop doubles the gumballs. Guess which one overflows the jar.'],
  ['pause-cat', 'Pause Cat', 'Visual experiment', 'A cat you can only see while it moves. Pause it and it is gone.'],
  ['flood-lab', 'Flood Lab', 'GIS and 3D simulation', 'Build walls in a 3D valley, start the storm and see where the water goes.'],
  ['neural-playground', 'Neural Playground', 'AI and machine learning', 'A small neural network, written from scratch, learning as you watch.'],
  ['route-planner', 'Route Planner', 'Software and data science', 'Finds a much shorter round trip through 60 delivery stops.'],
  ['green-watch', 'Green Watch', 'GIS and remote sensing', 'Compares two images and measures where the forest has gone.'],
  ['login-guard', 'Login Guard', 'Cybersecurity', 'Finds three kinds of login attack hidden in an hour of logins.'],
  ['ask-docs', 'Ask Docs', 'Search and chatbots', 'Answers only from your documents, and says when it does not know.']];
const PLAY = LAB.slice(0, 4), TOOLS = LAB.slice(4);
const NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][LAB.length] || LAB.length;
const cards = (list, cls) => `<ul class="lab ${cls}">${list.map(([id, n, k, t]) => `<li><a class="shot" href="https://axiomyra.github.io/${id}/" tabindex="-1" aria-hidden="true"><img src="media/${id}-page.jpg" width="960" height="640" alt="" loading="lazy"></a><h3>${n}</h3><p class="kind">${k}</p><p>${t}</p><p class="links"><a href="https://axiomyra.github.io/${id}/" aria-label="Try ${n}">Try it</a><a href="https://github.com/axiomyra/${id}" aria-label="${n} code on GitHub">Get the code</a></p></li>`).join('')}</ul>`;
const lab = full => `<section class="band" id="open-source"><div class="in">
 <div class="top"><h2>Open source projects</h2><a class="more" href="https://github.com/axiomyra">See all our code on GitHub</a></div>
 <p class="lead">${NUM} free projects from our teams. They run right in your browser, and the tools use sample data.</p>
 ${full ? `<h3 class="group">Tools and simulations</h3>${cards(TOOLS, '')}<h3 class="group">Games and visual experiments</h3>${cards(PLAY, 'four')}` : cards([...PLAY, ...TOOLS], 'small')}
</div></section>`;

// Channel news. YouTube numbers come from website/data/channel.json (news.js writes it); js/site.js swaps in newer ones when GitHub has them.
const LIVE = JSON.parse(fs.readFileSync(path.join(OUT, 'data', 'channel.json'), 'utf8')), count = n => n.toLocaleString('en-US');
const when = d => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(d)).replace(' at ', ', ') + ' UTC';
const CLIPS = [ // YouTube id, cover, title, Instagram and Facebook views as read on 28 December 2026
  ['NbEZzI3gUWc', 'half-charge', '2026 gave its last 1%', '4,996', '1.6K'],
  ['BGHfqUNkBVU', 'lift', 'The lift to 2027 is overloaded', '2,298', '1.1K'],
  ['mWb8O1_NYU8', 'elephant-chicks', 'Can 12 chicks lift an elephant?', '1,767', '5.4K']];
const news = `<section class="band ink" id="news" data-read="${LIVE.read}"><div class="in newsroom"><div><h2>Our videos are finding an audience</h2>
  <p class="big"><strong data-live="views">${count(LIVE.views)}</strong> views on YouTube since we opened the channel on 19 December 2026, across <span data-live="videos">${LIVE.videos}</span> videos.</p>
  <div class="row"><a class="btn white" href="https://www.youtube.com/@axiomyra">Watch on YouTube</a></div>
  <p class="fine">YouTube numbers read <span data-live="read">${when(LIVE.read)}</span>. Instagram and Facebook numbers read 28 December 2026.</p></div>
 <ul class="clips">${CLIPS.map(([id, img, t, ig, fb]) => `<li><a href="https://www.youtube.com/shorts/${id}"><img src="media/${img}-cover.jpg" width="540" height="960" alt="" loading="lazy"><h3>${t}</h3></a><p><strong data-live="${id}">${count(LIVE.top[id])}</strong> on YouTube</p><p>${ig} on Instagram</p><p>${fb} on Facebook</p></li>`).join('')}</ul></div></section>`;

const SITE = 'https://www.axiomyra.workers.dev';
const ORG = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Axiomyra', url: SITE + '/', logo: SITE + '/media/logo-wordmark.png', email: 'axiomyra@gmail.com', slogan: 'One truth. Infinite possibilities.', sameAs: [...SOCIAL.map(s => s[1]), 'https://github.com/axiomyra', 'https://www.tiktok.com/@axiomyra'] });
const FILES = [];
const page = (file, title, desc, body, scripts = '') => {
  const link = SITE + (file === 'index' ? '/' : '/' + file); FILES.push(link);
  const nav = NAV.map(([f, t]) => `<a href="${f}.html"${file === f ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  fs.writeFileSync(path.join(OUT, file + '.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#FFFFFF">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:site_name" content="Axiomyra"><meta property="og:url" content="${link}">
<meta property="og:image" content="${SITE}/media/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Axiomyra: big ideas, built by one company"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${link}">${file === 'index' ? `\n<script type="application/ld+json">${ORG}</script>` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='20' fill='%23111111'/%3E%3Cpath d='M22 78L50 24L78 78' fill='none' stroke='%23FFFFFF' stroke-width='11' stroke-linejoin='round' stroke-linecap='round'/%3E%3Ccircle cx='50' cy='67' r='9' fill='%23E6261F'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css">
${scripts}<script defer src="js/site.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="in">
 <a class="logo" href="index.html"><svg viewBox="0 0 100 100" aria-hidden="true">${MARK}</svg>axiomyra</a>
 <button id="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav"><svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" aria-hidden="true"><path d="M3 8h22M3 14h22M3 20h22"/></svg></button>
 <nav id="nav" aria-label="Main">${nav}<a class="go" href="contact.html"${file === 'contact' ? ' aria-current="page"' : ''}>Start a project</a></nav>
</div></header>
<main id="main" tabindex="-1">
${body}
</main>
<footer><div class="in"><div class="cols">
 <div><a class="logo" href="index.html"><svg viewBox="0 0 100 100" aria-hidden="true">${MARK}</svg>axiomyra</a><p>One truth. Infinite possibilities.</p>
  <div class="icons">${SOCIAL.map(([n, u, d]) => `<a href="${u}" aria-label="Axiomyra on ${n}">${icon(d)}</a>`).join('')}</div></div>
 <ul>${GROUPS.map(g => `<li><a class="spot" ${tone(g)} href="services.html#${g[0]}">${g[1]}</a></li>`).join('')}</ul>
 <ul><li><a href="work.html">Portfolio</a></li><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li><li><a href="mailto:axiomyra@gmail.com">axiomyra@gmail.com</a></li></ul>
</div></div></footer>
</body>
</html>
`);
};
const opening = (h, p, extra = '') => `<section class="band open">${flat('ghost')}<div class="in"><h1>${h}</h1><p class="lead">${p}</p>${extra}</div></section>`;
const CTA = `<section class="band red"><div class="in top"><div><h2>Have something in mind?</h2><p class="lead">Send a few lines. We reply with questions, a plan and a quote.</p></div><a class="btn white" href="contact.html">Start a project</a></div></section>`;
const follow = `<section class="band"><div class="in"><h2>Follow our work</h2><div class="social">${SOCIAL.map(([n, u, d]) => `<a href="${u}">${icon(d)}${n}</a>`).join('')}</div></div></section>`;
const STEPS = `<ol class="steps">${[['Agree', 'We settle the goal, scope, price and deadline before work begins.'], ['Plan', 'A project manager sets milestones and brings in the right people.'], ['Build', 'You review the work in stages and can ask for changes early.'], ['Check', 'We test everything before we hand it to you.'], ['Support', 'You get documentation, training and help after launch.']].map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;

page('index', 'AI, software, maps and design company | Axiomyra', 'Axiomyra builds AI assistants, websites, apps, maps, cloud systems, design and marketing, with 22 departments in one company.', `
<section class="hero"><div class="words"><h1>Big ideas, built by one company</h1>
  <p class="lead">AI, software, maps, cloud, design and marketing. Axiomyra brings 22 departments to your project, so you never have to manage five suppliers.</p>
  <div class="row"><a class="btn" href="contact.html">Start a project</a><a class="btn line" href="work.html">Try our demos</a></div></div>
 <div class="stage" id="stage">${flat('flat')}<canvas id="sky" role="img" aria-label="3D metro map. Six coloured lines with 22 stations, one for each department, meet at the Axiomyra logo"></canvas>
  <div id="names">${MAP.map(l => `<a href="services.html#${l.id}" data-line="${l.id}" style="--c:${l.c};--on:${l.on}">${l.name}</a>`).join('')}</div>
  <div class="ctl"><p id="say">Six lines, 22 departments, one company.</p><button type="button" id="pause">Pause</button></div></div>
 <script type="application/json" id="map">${JSON.stringify(MAP)}</script>
</section>
<a class="ticker" href="#news"><strong>Channel news</strong><span><span data-live="views">${count(LIVE.views)}</span> views on YouTube since 19 December 2026</span></a>
<section class="band"><div class="in">
 <div class="top"><h2>Six areas, 22 departments</h2><a class="more" href="services.html">See what each one does</a></div>
 <div class="routes">${GROUPS.map(g => `<div class="route" ${tone(g)}><div><h3><a href="services.html#${g[0]}">${g[1]}</a></h3><p>${g[2]}</p></div><ul>${g[4].map(d => `<li>${d[0]}</li>`).join('')}</ul></div>`).join('')}</div>
</div></section>
<section class="band soft"><div class="in">
 <div class="top"><h2>Demos you can try</h2><a class="more" href="work.html">Open the portfolio</a></div>
 <p class="lead">Five working demos we built to show what we can do, plus our own brand.</p>
 <div class="works">${WORKS.map(w => `<a class="tilt" href="work.html#${w[0]}">${w[4]}<h3>${w[1]}</h3><p class="kind">${w[2]}</p><p>${w[3]}</p></a>`).join('')}</div>
</div></section>
${lab(false)}
${news}
<section class="band"><div class="in"><h2>You always know what happens next</h2>${STEPS}</div></section>
${follow}${CTA}`, THREE + '\n<script defer src="js/hero.js"></script>\n');

page('services', 'Axiomyra services', 'All 22 Axiomyra departments: AI, data, GIS, software, apps, games, cloud, security, design, video, marketing, finance, HR and more.',
  opening('Everything your project needs', 'Hire one department for a single task, or bring several together for a complete product.', `<div class="jump">${GROUPS.map(g => `<a class="spot" ${tone(g)} href="#${g[0]}">${g[1]}</a>`).join('')}</div>`) +
  GROUPS.map(g => `<section class="area" ${tone(g)} id="${g[0]}"><div class="sign"><h2>${g[1]}</h2><p class="lead">${g[2]}</p><div class="row"><a class="btn" href="contact.html" data-pick="${g[3]}">Ask about this</a></div></div><ul class="deps">${g[4].map(d => `<li><h3>${d[0]}</h3><p>${d[1]}</p></li>`).join('')}</ul></section>`).join('') + CTA);

const facts = o => `<dl>${Object.entries(o).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const kase = (i, text, f, demo) => `<section class="band ${i % 2 ? 'soft flip' : ''}" id="${WORKS[i][0]}"><div class="in case"><div><h2>${WORKS[i][1]}</h2><p>${text}</p>${facts(f)}</div><div class="demo">${demo}</div></div></section>`;
const why = (t, w) => `<button type="button" data-why="${w}">${t}</button>`, ok = (t, w) => `<button type="button" data-ok="${w}">${t}</button>`;
page('work', 'Axiomyra portfolio', 'Try working demos by Axiomyra: a booking assistant, a 3D product page, a land change map, security training and a game.',
  opening('Work you can try, not just look at', 'We built five demos to show our skills. They use sample businesses and sample data, and are not client projects. After those you will find our own brand and ' + NUM.toLowerCase() + ' open source projects.', `<div class="jump">${WORKS.map(w => `<a href="#${w[0]}">${w[1]}</a>`).join('')}<a href="#open-source">Open source</a></div>`) +
  kase(0, 'A clinic loses bookings when nobody picks up the phone. This assistant answers common questions, books a visit and knows when to bring in a person.', { Departments: 'AI, web development, UI/UX', 'Try it': 'Ask about prices, or type "dental on Friday"', 'Demo note': 'Follows a script. A live version would use an AI model and your calendar.' },
    `<div class="bar"><strong>Clinic assistant</strong><span>Demo</span></div><div class="chat" id="log" role="log" aria-label="Conversation" tabindex="0"></div><div class="bar"><div id="chips"></div></div><form class="send" id="ask"><input id="words" aria-label="Your message" placeholder="Type a message" autocomplete="off"><button class="btn">Send</button></form>`) +
  kase(1, 'Photos only show one side. A 3D product page lets a shopper turn the item, pick a colour and see it working before they buy.', { Departments: '3D animation, web development', 'Try it': 'Drag the lamp, or use the arrow keys', 'Demo note': 'The shop and the price are samples.' },
    `<canvas id="shop3d" tabindex="0" role="img" aria-label="3D desk lamp. Use the left and right arrow keys to turn it."></canvas><div class="bar"><div id="colours" role="group" aria-label="Lamp colour">${[['Red', '#E6261F'], ['Blue', '#0A5CFF'], ['Amber', '#FFB400'], ['White', '#F4F4F4']].map(([n, c], i) => `<button type="button" class="swatch" aria-label="${n}" aria-pressed="${!i}" data-c="${c}" style="background:${c}"></button>`).join('')}</div><button type="button" class="chip" id="light" aria-pressed="true">Light on</button></div><div class="bar"><div><strong>Desk lamp, <span id="shade">Red</span></strong><span>$48</span></div><button type="button" class="btn" id="cart">Add to basket</button></div>`) +
  kase(2, 'Planners need to see how land is changing. This map compares two surveys, shows plant cover and measures each type of land.', { Departments: 'GIS and GeoAI, data science', 'Try it': 'Move the slider, then switch to plant cover', 'Demo note': 'The landscape is computer-made. A real project would use satellite images.' },
    `<div class="wipe"><canvas id="landmap" role="img" aria-label="Map of a landscape before and after ten years of city growth"></canvas><b>Before</b><b>After</b></div><div class="bar"><input type="range" id="wipe" min="0" max="100" value="50" aria-label="Compare before and after"><div id="looks" role="group" aria-label="Map layer"><button type="button" class="chip" data-look="photo" aria-pressed="true">Photo view</button><button type="button" class="chip" data-look="plants" aria-pressed="false">Plant cover</button></div></div><div class="nums" id="counts"></div>`) +
  kase(3, 'Many attacks begin with one convincing email. This two-minute exercise shows staff what to check before they click.', { Departments: 'Cybersecurity, training', 'Try it': 'Tap everything that looks wrong', 'Demo note': 'The company and the email are invented.' },
    `<div class="letter" id="letter"><strong>From:</strong> ${why('Payroll Team &lt;payroll@example-secure-login.test&gt;', 'The address does not belong to your company.')}<br><strong>Subject:</strong> ${why('URGENT: your salary is on hold', 'Pressure and fear are used to make you rush.')}<p>${why('Dear user,', 'Your real payroll team knows your name.')}</p><p>${ok('This month&#39;s salaries are paid on the 30th.', 'On its own, a pay date is ordinary information.')}</p><p>${why('Confirm your password within 1 hour to get paid.', 'No real team asks for your password by email.')}</p><p>${why('Open the payroll form (form.zip)', 'An unexpected zip file can carry harmful software.')}</p><p>${ok('Regards, Payroll', 'A plain sign-off is normal, though it proves nothing.')}</p></div><p class="why" id="why" role="status">Find the 5 warning signs. Tap anything that looks wrong.</p><div class="bar"><button type="button" class="chip" id="again">Start again</button></div>`) +
  kase(4, 'A small browser game made from two circles and one button. Easy to learn, hard to put down, and light enough to run on any phone.', { Departments: 'Game development, UI/UX', Controls: 'Tap, or press the space bar, to switch lanes', Goal: 'Collect green dots and avoid red blocks' },
    `<canvas id="ring" tabindex="0" role="img" aria-label="Ring Runner game. Press space to start and to switch lanes."></canvas>`) +
  kase(5, 'This one is real. We named the company, drew the logo, chose the colours and made the launch teaser shared on our social pages.', { Departments: 'Graphic design, video production', Made: 'Logo, covers for four platforms, team posters, teaser', Idea: 'One dot for one truth, 22 dots for 22 departments' },
    `<div class="film"><video src="media/axiomyra-teaser.mp4" poster="media/teaser.jpg" controls playsinline preload="none" aria-label="Axiomyra launch teaser"></video><div><img src="media/logo-wordmark.png" alt="Axiomyra wordmark" loading="lazy"><ul aria-label="Brand colours">${["#26215C","#3C3489","#7F77DD","#EEEDFE","#5DCAA5"].map(c => `<li style="background:${c}"></li>`).join("")}</ul></div></div>`) + lab(true) + CTA, THREE + '\n<script defer src="js/demos.js"></script>\n');

page('about', 'About Axiomyra', 'Axiomyra is a technology and creative services company that plans, builds, tests and supports projects with 22 departments.',
  opening('One truth. Infinite possibilities.', 'An axiom is something so clearly true that everything else can be built on it. Ours is simple: good work starts with one team that takes full responsibility.') +
  `<section class="band"><div class="in split"><h2>Why we put 22 departments together</h2><div><p class="lead" style="margin-top:0">Projects often go wrong in the gaps: the designer never spoke to the developer, or nobody planned for security. We keep those people in one company.</p><p class="lead">You speak to one project manager. Behind them are the engineers, analysts, designers, marketers and support staff your project needs. We work locally and remotely with clients around the world.</p></div></div></section>
<section class="band soft"><div class="in"><h2>How a project runs</h2>${STEPS}</div></section>
<section class="band"><div class="in"><h2>Three ways to work with us</h2><dl class="hire"><div><dt>One task</dt><dd>A logo, a security check, a map or a single feature. Best when you know exactly what you need.</dd></div><div><dt>A complete project</dt><dd>We plan, design, build, test and launch it. Best when you have a goal and want one company responsible for it.</dd></div><div><dt>A remote team</dt><dd>Our people work alongside yours for as long as you need them. Best for ongoing work or extra skills.</dd></div></dl></div></section>` + follow + CTA);

page('contact', 'Contact Axiomyra', 'Tell Axiomyra about your project and get questions, a plan and a quote in reply.',
  `<section class="band"><div class="in split"><div><h1>Tell us what you need built</h1><p class="lead">A few lines are enough. Your brief opens as an email, ready for you to send.</p><a class="mail" href="mailto:axiomyra@gmail.com">axiomyra@gmail.com</a></div>
 <form id="brief" novalidate><div><label for="name">Your name (required)</label><input id="name" autocomplete="name" required aria-describedby="name-err"><p class="err" id="name-err"></p></div>
  <label for="need">What you need<select id="need">${['AI chatbot or assistant', 'Website or mobile app', 'Data or machine learning', 'Maps or remote sensing', 'Cloud or networks', 'Cybersecurity', 'Design or video', 'Digital marketing', 'Something else'].map(o => `<option>${o}</option>`).join('')}</select></label>
  <div class="wide"><label for="about">About the project (required)</label><textarea id="about" required aria-describedby="about-err" placeholder="What should it do, and who is it for?"></textarea><p class="err" id="about-err"></p></div>
  <label for="when">Deadline (optional)<input id="when" placeholder="For example, end of March"></label><label for="budget">Budget range (optional)<input id="budget"></label>
  <div class="row wide"><button class="btn">Open as email</button><button class="btn line" type="button" id="copy">Copy brief</button></div><p class="wide" id="note" role="status"></p></form></div></section>
<section class="band soft"><div class="in split"><h2>Common questions</h2><div>${[['How much does a project cost?', 'It depends on the size and the deadline. Send a short description and we reply with questions, a plan and a written quote. Asking costs nothing.'], ['Do you work with clients in other countries?', 'Yes. We work locally and remotely, with calls and updates online.'], ['I only have a rough idea. Is that enough?', 'Yes. Tell us the problem you want to solve and who it is for. We help you turn it into a clear plan.'], ['What happens after launch?', 'We hand over documentation and show you how everything works. You can also keep us on for support and improvements.']].map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>` + follow);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${FILES.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
// Shown for a mistyped address. Links start with / because the wrong address can be at any depth.
fs.writeFileSync(path.join(OUT, '404.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Axiomyra</title><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap" rel="stylesheet"><link rel="stylesheet" href="/css/site.css"></head>
<body><main class="band"><div class="in"><h1>Page not found</h1><p class="lead">This address does not exist.</p><div class="row"><a class="btn" href="/">Go to the home page</a></div></div></main></body></html>
`);
console.log('Wrote 5 pages and the 404 page,', COUNT, 'departments,', WORKS.length, 'portfolio pieces,', LAB.length, 'open source projects');
