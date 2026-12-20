{
const $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);

// phone menu
const menu = $('menu'), nav = document.querySelector('nav');
const open = v => { nav.classList.toggle('show', v); menu.setAttribute('aria-expanded', v); };
menu.addEventListener('click', () => open(!nav.classList.contains('show')));
nav.addEventListener('click', () => open(false));
addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });

// cards that lean towards the pointer
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) all('.tilt').forEach(c => {
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(18px)`; });
  c.addEventListener('pointerleave', () => { c.style.transform = ''; });
});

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
  form.addEventListener('submit', e => {
    e.preventDefault();
    location.href = `mailto:axiomyra@gmail.com?subject=${encodeURIComponent('Project enquiry: ' + $('need').value)}&body=${encodeURIComponent(text())}`;
    $('note').textContent = 'Press send in your email app. If nothing opened, copy the brief and email it to axiomyra@gmail.com.';
  });
  $('copy').addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    try { await navigator.clipboard.writeText(text()); $('note').textContent = 'Copied. Paste it into an email to axiomyra@gmail.com.'; }
    catch { $('note').textContent = 'Copying was blocked. Please email axiomyra@gmail.com directly.'; }
  });
}
}
