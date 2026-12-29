{
const $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);

// phone menu
const menu = $('menu'), nav = document.querySelector('nav');
const open = v => { nav.classList.toggle('show', v); menu.setAttribute('aria-expanded', v); };
menu.addEventListener('click', () => open(!nav.classList.contains('show')));
nav.addEventListener('click', () => open(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('show')) { open(false); menu.focus(); } });

// cards that lean towards the pointer
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) all('.tilt').forEach(c => {
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); c.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(18px)`; });
  c.addEventListener('pointerleave', () => { c.style.transform = ''; });
});

// channel news: the page is built with the last numbers read; newer ones come from our public GitHub file, which updates about once an hour
const board = $('news');
if (board) {
  const show = (k, v) => all(`[data-live="${k}"]`).forEach(e => { e.textContent = v; }), num = n => n.toLocaleString('en-US');
  const refresh = async () => {
    try {
      const r = await fetch('https://raw.githubusercontent.com/axiomyra/website/main/website/data/channel.json'); if (!r.ok) return;
      const d = await r.json(), t = new Date(d.read); if (!(t > new Date(board.dataset.read)) || !(d.views > 0)) return;
      board.dataset.read = d.read; show('views', num(d.views)); show('videos', num(d.videos)); Object.entries(d.top).forEach(([id, n]) => show(id, num(n)));
      show('read', t.toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(' at ', ', '));
    } catch {} // offline or blocked: the dated numbers stay
  };
  refresh(); setInterval(() => { if (!document.hidden) refresh(); }, 600000);
}

// project brief: opens in the visitor's own email app; this page sends nothing
const KEY = 'axiomyra-brief', IDS = ['name', 'need', 'about', 'when', 'budget'];
const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const write = d => { try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
all('[data-pick]').forEach(a => a.addEventListener('click', () => write({ ...read(), need: a.dataset.pick })));
const form = $('brief');
if (form) {
  const d = read(); IDS.forEach(i => { if (d[i]) $(i).value = d[i]; }); if (!$('need').value) $('need').selectedIndex = 0;
  form.addEventListener('input', () => write(Object.fromEntries(IDS.map(i => [i, $(i).value]))));
  const text = () => [['Name', 'name'], ['What I need', 'need'], ['Deadline', 'when'], ['Budget', 'budget']]
    .filter(([, id]) => $(id).value.trim()).map(([label, id]) => `${label}: ${$(id).value.trim()}`).join('\r\n') + '\r\n\r\n' + $('about').value.trim();
  const SAY = { name: 'Add your name so we know who to reply to.', about: 'Tell us a little about the project.' };
  const check = id => { const bad = !$(id).value.trim(); $(id + '-err').textContent = bad ? SAY[id] : ''; $(id).setAttribute('aria-invalid', bad); return !bad; };
  const valid = () => { const bad = Object.keys(SAY).filter(id => !check(id)); if (bad[0]) $(bad[0]).focus(); return !bad.length; };
  Object.keys(SAY).forEach(id => $(id).addEventListener('input', () => { if ($(id + '-err').textContent) check(id); }));
  form.addEventListener('submit', e => {
    e.preventDefault(); if (!valid()) return;
    location.href = `mailto:axiomyra@gmail.com?subject=${encodeURIComponent('Project enquiry: ' + $('need').value)}&body=${encodeURIComponent(text())}`;
    $('note').textContent = 'Press send in your email app. If nothing opened, copy the brief and email it to axiomyra@gmail.com.';
  });
  $('copy').addEventListener('click', async () => {
    if (!valid()) return;
    try { await navigator.clipboard.writeText(text()); $('note').textContent = 'Copied. Paste it into an email to axiomyra@gmail.com.'; }
    catch { $('note').textContent = 'Copying was blocked. Please email axiomyra@gmail.com directly.'; }
  });
}
}
