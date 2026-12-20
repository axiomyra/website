const el = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');

// 1. Clinic booking assistant (scripted: it matches words, no live AI behind it)
{
const log = el('log'), chips = el('chips');
let step = null, plan = {};
const add = (t, me) => { const p = document.createElement('p'); p.textContent = t; if (me) p.className = 'me'; log.append(p); log.scrollTop = log.scrollHeight; };
const offer = list => { chips.replaceChildren(...list.map(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = t; b.onclick = () => hear(t); return b; })); };
const MENU = ['Book a visit', 'Opening hours', 'Prices', 'Talk to a person'];
const KINDS = ['Check-up', 'Dental visit', 'Eye test'], DAYS = ['Monday', 'Wednesday', 'Friday'];
function reply(q) {
  const s = q.toLowerCase();
  if (/emergenc|chest pain|bleed|can.?t breathe|unconscious/.test(s)) { step = null; return ['This sounds urgent. Please call your local emergency number now. I can only help with bookings.', MENU]; }
  if (/cancel|start again|stop/.test(s)) { step = null; return ['No problem, I have cleared that. What else can I help with?', MENU]; }
  if (step === 'kind') { const k = KINDS.find(x => s.includes(x.toLowerCase().split(/[ -]/)[0])); if (!k) return ['We offer check-ups, dental visits and eye tests. Which one do you need?', KINDS]; plan.kind = k; step = 'day'; return [`${k}, got it. Which day suits you?`, DAYS]; }
  if (step === 'day') { const d = DAYS.find(x => s.includes(x.toLowerCase().slice(0, 3))); if (!d) return ['I have Monday, Wednesday or Friday free. Which is best?', DAYS]; plan.day = d; step = 'name'; return ['And what name should I put it under?', ['Start again']]; }
  if (step === 'name') { step = null; return [`Done, ${q.trim().slice(0, 40)}. ${plan.kind} on ${plan.day} at 10:30. In a live system this would go straight into the clinic calendar.`, MENU]; }
  if (/book|appoint|visit|check|dent|eye/.test(s)) { const k = KINDS.find(x => s.includes(x.toLowerCase().split(/[ -]/)[0])); const d = DAYS.find(x => s.includes(x.toLowerCase().slice(0, 3))); plan = { kind: k, day: d }; if (k && d) { step = 'name'; return [`${k} on ${d}, no problem. What name should I put it under?`, ['Start again']]; } step = k ? 'day' : 'kind'; return k ? [`I can book that: ${k.toLowerCase()}. Which day suits you?`, DAYS] : ['Happy to help. What kind of visit do you need?', KINDS]; }
  if (/hour|open|close|time/.test(s)) return ['We are open Monday to Saturday, 9 am to 8 pm.', MENU];
  if (/price|cost|fee|much/.test(s)) return ['A check-up is $25, a dental visit is $40 and an eye test is $20. These are sample prices.', MENU];
  if (/person|human|staff|call/.test(s)) return ['I will pass this chat to the front desk, with everything you have told me so far.', MENU];
  if (/^(hi|hello|hey|salam|assalam)/.test(s)) return ['Hello! I can book a visit, share prices or answer questions.', MENU];
  return ['I am not sure about that one, so I would pass it to a person. I can also book a visit for you.', MENU];
}
function hear(q) { add(q, true); const [t, next] = reply(q); setTimeout(() => { add(t); offer(next); }, calm.matches ? 0 : 450); }
el('ask').addEventListener('submit', e => { e.preventDefault(); const i = el('words'); if (i.value.trim()) hear(i.value.trim()); i.value = ''; });
add('Hello! I am the clinic assistant. How can I help?'); offer(MENU);
}

// 2. Product page with a real 3D lamp
try {
  const T = THREE, canvas = el('shop3d'), gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 50); cam.position.set(0, 2.6, 9); cam.lookAt(0, 1.45, 0);
  scene.add(new T.HemisphereLight(0xEEEDFE, 0x26215C, 1.6));
  const sun = new T.DirectionalLight(0xffffff, 2.4); sun.position.set(-4, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
  const lamp = new T.Group(), paint = new T.MeshPhysicalMaterial({ color: 0x5DCAA5, roughness: .35, clearcoat: .7, side: T.DoubleSide }), brass = new T.MeshStandardMaterial({ color: 0xE9C98A, metalness: .75, roughness: .3 });
  const put = (g, m, x, y, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; lamp.add(o); return o; };
  put(new T.CylinderGeometry(.92, 1, .18, 64), paint, 0, .09);
  const rod = (a, b) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), o = put(new T.CylinderGeometry(.055, .055, d.length(), 20), brass, 0, 0); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); };
  rod([0, .15, 0], [-.75, 1.75, 0]); rod([-.75, 1.75, 0], [.55, 2.95, 0]);
  [[0, .2], [-.75, 1.75], [.55, 2.95]].forEach(([x, y]) => put(new T.SphereGeometry(.12, 24, 18), brass, x, y));
  const head = new T.Group(); head.position.set(.62, 2.9, 0); head.rotation.z = .42; lamp.add(head);
  const shade = new T.Mesh(new T.LatheGeometry([[.12, .12], [.2, .1], [.34, -.12], [.6, -.5], [.78, -.82]].map(p => new T.Vector2(...p)), 64), paint); shade.castShadow = true; head.add(shade);
  const bulbMat = new T.MeshStandardMaterial({ color: 0xFFF3D6, emissive: 0xFFD98A, emissiveIntensity: 1.6 }), bulb = new T.Mesh(new T.SphereGeometry(.2, 24, 18), bulbMat); bulb.position.y = -.5; head.add(bulb);
  const glow = new T.PointLight(0xFFD08A, 26, 9); glow.position.y = -.75; head.add(glow);
  scene.add(lamp);
  const floor = new T.Mesh(new T.CircleGeometry(2.7, 80), new T.MeshStandardMaterial({ color: 0x4A419E, roughness: .9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  let turn = -.45, vel = .25, drag = null, seen = false, frame = 0, last = 0;
  const draw = () => { lamp.rotation.y = turn; gl.render(scene, cam); };
  const loop = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (drag === null && !calm.matches) turn += vel * dt; draw(); frame = seen && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (!frame && seen) { last = performance.now(); frame = requestAnimationFrame(loop); } };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(canvas); document.addEventListener('visibilitychange', wake);
  new ResizeObserver(() => { const w = canvas.clientWidth, h = canvas.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); }).observe(canvas);
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (drag !== null) { turn += (e.clientX - drag) * .01; drag = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { drag = null; vel = 0; }));
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (d) { turn += d; vel = 0; e.preventDefault(); } });
  el('colours').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; paint.color.set(b.dataset.c); [...el('colours').children].forEach(x => x.setAttribute('aria-pressed', x === b)); el('shade').textContent = b.getAttribute('aria-label'); });
  el('light').addEventListener('click', e => { const v = glow.intensity === 0; glow.intensity = v ? 26 : 0; bulbMat.emissiveIntensity = v ? 1.6 : 0; e.target.setAttribute('aria-pressed', v); e.target.textContent = v ? 'Light on' : 'Light off'; });
} catch (e) { el('shop3d').hidden = true; console.warn('3D is not available here.', e); }
{ let n = 0; el('cart').addEventListener('click', e => { n++; e.target.textContent = `In basket: ${n}`; }); }

// 3. Land change map: an invented landscape, counted pixel by pixel
{
const W = 480, H = 300, cv = el('landmap'), g = cv.getContext('2d'); cv.width = W; cv.height = H;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .28 + noise(x * 4.3, y * 4.3) * .17;
const LOOK = { photo: [[36, 78, 120], [38, 84, 52], [150, 160, 88], [176, 168, 162]], plants: [[60, 70, 110], [20, 140, 90], [214, 214, 110], [196, 92, 92]] };
function survey(later) {
  const map = new Uint8Array(W * H), count = [0, 0, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x / 60 + 4, y / 60 + 9), river = Math.abs(y - (150 + Math.sin(x / 62) * 46 + (fbm(x / 40, 3) - .5) * 60)), town = Math.hypot((x - 300) / 1.25, y - 105) + (fbm(x / 18, y / 18) - .5) * 70, town2 = Math.hypot(x - 110, y - 225) + (fbm(x / 15 + 8, y / 15) - .5) * 60;
    const c = river < 9 ? 0 : town < (later ? 78 : 40) || (later && town2 < 34) ? 3 : n > (later ? .56 : .48) ? 1 : 2;
    map[y * W + x] = c; count[c]++;
  }
  return { map, count };
}
const years = [survey(false), survey(true)], pics = {};
function picture(y, look) {
  const id = y + look; if (pics[id]) return pics[id];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), im = q.createImageData(W, H), m = years[y].map;
  for (let i = 0; i < m.length; i++) { const x = i % W, r = Math.floor(i / W), k = m[i], col = LOOK[look][k]; let s = 1; if (look === 'photo') s = k === 3 ? ((x % 9 < 1 || r % 8 < 1) ? .6 : .85 + hash(Math.floor(x / 9), Math.floor(r / 8)) * .35) : k === 2 ? .82 + hash(Math.floor((x + r * .3) / 26), Math.floor((r - x * .2) / 18)) * .36 : k === 1 ? .72 + hash(x >> 1, r >> 1) * .5 : .92 + noise(x / 8, r / 3) * .16; for (let j = 0; j < 3; j++) im.data[i * 4 + j] = col[j] * s; im.data[i * 4 + 3] = 255; }
  q.putImageData(im, 0, 0); return pics[id] = c;
}
let look = 'photo';
function show() { const x = Math.round(W * el('wipe').value / 100); g.drawImage(picture(1, look), 0, 0); if (x > 0) g.drawImage(picture(0, look), 0, 0, x, H, 0, 0, x, H); g.fillStyle = '#EEEDFE'; g.fillRect(x - 1.5, 0, 3, H); }
el('wipe').addEventListener('input', show);
el('looks').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; look = b.dataset.look; [...el('looks').children].forEach(x => x.setAttribute('aria-pressed', x === b)); show(); });
const pct = (y, k) => Math.round(years[y].count[k] / (W * H) * 100);
el('counts').innerHTML = [['Built-up land', 3], ['Forest', 1], ['Farmland', 2]].map(([n, k]) => `<div><strong>${pct(0, k)}% to ${pct(1, k)}%</strong>${n}</div>`).join('');
show();
}

// 4. Spot the fake email
{
const total = document.querySelectorAll('#letter [data-why]').length; let found = 0;
el('letter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const why = b.dataset.why;
  if (why && !b.classList.contains('hit')) { b.classList.add('hit'); found++; }
  if (!why) b.classList.add('no');
  el('why').textContent = why ? `${found} of ${total} found. ${why}${found === total ? ' You found them all.' : ''}` : `This part is normal. ${b.dataset.ok}`;
});
el('again').addEventListener('click', () => { found = 0; document.querySelectorAll('#letter button').forEach(b => b.classList.remove('hit', 'no')); el('why').textContent = `Find the ${total} warning signs. Tap anything that looks wrong.`; });
}

// 5. One-button game
{
const cv = el('ring'), g = cv.getContext('2d'), S = 440, C = S / 2, LANE = [118, 172], ratio = Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = S * ratio; g.scale(ratio, ratio);
let state = 'ready', a, lane, r, items, next, score, best = 0, last = 0, frame = 0;
try { best = +localStorage.getItem('axiomyra-ring') || 0; } catch {}
function reset() { a = -Math.PI / 2; lane = 1; r = LANE[1]; items = []; next = a + 1.5; score = 0; }
const at = (ang, rad) => [C + Math.cos(ang) * rad, C + Math.sin(ang) * rad];
const disc = (p, rad, c) => { g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], rad, 0, 7); g.fill(); };
function paint() {
  g.fillStyle = '#17133F'; g.fillRect(0, 0, S, S); g.lineWidth = 3; g.strokeStyle = '#3C3489'; LANE.forEach(x => { g.beginPath(); g.arc(C, C, x, 0, 7); g.stroke(); });
  items.forEach(i => { const p = at(i.a, LANE[i.lane]); if (i.good) disc(p, 8, '#5DCAA5'); else { g.save(); g.translate(...p); g.rotate(i.a); g.fillStyle = '#FF8A73'; g.beginPath(); g.roundRect(-13, -13, 26, 26, 6); g.fill(); g.restore(); } });
  for (let i = 8; i > 0; i--) { g.globalAlpha = .07 * (9 - i); disc(at(a - i * .035, r), 12 - i, '#EEEDFE'); } g.globalAlpha = 1; disc(at(a, r), 13, '#EEEDFE');
  g.fillStyle = '#EEEDFE'; g.textAlign = 'center'; g.font = '600 54px Syne,sans-serif'; g.fillText(score, C, C + 8); g.font = '500 17px "Space Grotesk",sans-serif';
  g.fillText(state === 'play' ? `Best ${best}` : state === 'over' ? 'Tap to try again' : 'Tap to start', C, C + 42);
}
function tick(t) {
  const dt = Math.min(.04, (t - last) / 1000); last = t; a += dt * (1.25 + Math.min(1.2, score * .035)); r += (LANE[lane] - r) * Math.min(1, dt * 16);
  while (next < a + 4.4) { items.push({ a: next, lane: Math.random() < .5 ? 0 : 1, good: Math.random() < .5 }); next += .62; }
  for (const i of items) if (!i.done && Math.abs(i.a - a) < .1 && Math.abs(r - LANE[i.lane]) < 24) { i.done = 1; if (i.good) { score++; i.a = -99; } else { state = 'over'; if (score > best) { best = score; try { localStorage.setItem('axiomyra-ring', best); } catch {} } } }
  items = items.filter(i => i.a > a - .5); paint(); frame = state === 'play' ? requestAnimationFrame(tick) : 0;
}
const tap = () => { if (state === 'play') lane = 1 - lane; else { reset(); state = 'play'; last = performance.now(); cancelAnimationFrame(frame); frame = requestAnimationFrame(tick); } };
cv.addEventListener('pointerdown', tap); cv.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) tap(); } });
new IntersectionObserver(e => { if (!e[0].isIntersecting && state === 'play') { state = 'ready'; cancelAnimationFrame(frame); reset(); paint(); } }).observe(cv);
reset(); paint(); document.fonts.ready.then(() => { if (state === 'ready') paint(); });
}
