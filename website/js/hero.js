// 3D opening: the solid logo, and a cloud of points that rebuilds itself into each service.
{
const $ = id => document.getElementById(id), TAU = Math.PI * 2, R = Math.random;
const PICKS = [
  ['logo', 'Axiomyra', 'One truth. Infinite possibilities.'],
  ['ai', 'AI', 'Assistants and models that learn from your data.'],
  ['soft', 'Software', 'Websites, apps and tools built around your work.'],
  ['geo', 'GeoAI', 'Maps and satellite images turned into answers.'],
  ['cloud', 'Cloud', 'Servers, networks and security that stay up.'],
  ['design', 'Design', 'Brands, screens, video, games and 3D.'],
  ['mkt', 'Marketing', 'Campaigns that bring you the right customers.']];
const still = matchMedia('(prefers-reduced-motion:reduce)');
let choose = () => {};
function press(key, byUser) {
  [...$('tabs').children].forEach(b => b.dataset.key && b.setAttribute('aria-pressed', b.dataset.key === key));
  $('say').textContent = PICKS.find(p => p[0] === key)[2];
  choose(key); if (byUser) auto = false;
}
let auto = !still.matches, playing = !still.matches;
$('tabs').innerHTML = PICKS.map(p => `<button type="button" data-key="${p[0]}" aria-pressed="false">${p[1]}</button>`).join('') + '<button type="button" id="pause">Pause</button>';
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b) press(b.dataset.key, true); });

const on = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), fuzz = (p, s) => p.map(v => v + (R() - .5) * s);
const onPath = (pts, s) => { const i = Math.floor(R() * (pts.length - 1)); return fuzz(on(pts[i], pts[i + 1], R()), s); };
const ball = r => { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u); return [r * q * Math.cos(a), r * u, r * q * Math.sin(a)]; };
const net = [4, 7, 7, 4].map((n, c) => Array.from({ length: n }, (_, i) => [-2.1 + c * 1.4, Math.cos(i / n * TAU) * (n > 4 ? 1.5 : .9), Math.sin(i / n * TAU) * (n > 4 ? 1.5 : .9)]));
const puffs = [[-1.3, -.35, 0, .85], [-.3, .35, .1, 1.15], [.95, .1, -.1, .95], [1.75, -.45, 0, .65], [.2, -.5, .5, .85], [.2, -.5, -.6, .8]];
const SHAPE = {
  logo() { if (R() < .45) { const a = R() * TAU, r = 2.75 + (R() - .5) * .34; return [Math.cos(a) * r, Math.sin(a) * r * .3 + (R() - .5) * .07, Math.sin(a) * r]; } return ball(2.5 + R() * 1.4); },
  ai() { if (R() < .42) { const l = net[Math.floor(R() * 4)], p = l[Math.floor(R() * l.length)], b = ball(.13); return p.map((v, i) => v + b[i]); } const c = Math.floor(R() * 3), a = net[c], b = net[c + 1]; return fuzz(on(a[Math.floor(R() * a.length)], b[Math.floor(R() * b.length)], R()), .02); },
  soft() { const z = (R() - .5) * .7, k = R(); const p = k < .38 ? onPath([[-1.2, 1.15, 0], [-2.35, 0, 0], [-1.2, -1.15, 0]], .16) : k < .76 ? onPath([[1.2, 1.15, 0], [2.35, 0, 0], [1.2, -1.15, 0]], .16) : onPath([[.45, 1.5, 0], [-.45, -1.5, 0]], .16); p[2] = z; return p; },
  geo() { const r = 1.75, k = R(); if (k < .13) { const a = R() * TAU; return [Math.cos(a) * 2.6, Math.sin(a) * 1.1, Math.sin(a) * 2.35]; } if (k < .18) { const b = ball(.17); return [b[0] + 1.84, b[1] + .78, b[2] + 1.66]; } const a = R() * TAU; if (k < .58) { const m = Math.floor(R() * 10) / 10 * Math.PI; return [r * Math.cos(a) * Math.cos(m), r * Math.sin(a), r * Math.cos(a) * Math.sin(m)]; } const la = (Math.floor(R() * 7) - 3) / 4 * Math.PI / 2; return [r * Math.cos(la) * Math.cos(a), r * Math.sin(la), r * Math.cos(la) * Math.sin(a)]; },
  cloud() { for (;;) { const i = Math.floor(R() * 6), [x, y, z, r] = puffs[i], b = ball(r), p = [b[0] + x, Math.max(-1.05, b[1] + y), b[2] + z]; if (puffs.every((q, j) => j === i || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > q[3] * .96)) return p; } },
  design() { const f = t => [(1.45 + .58 * Math.cos(3 * t)) * Math.cos(2 * t), (1.45 + .58 * Math.cos(3 * t)) * Math.sin(2 * t), .9 * Math.sin(3 * t)], p = f(R() * TAU), b = ball(.27); return p.map((v, i) => v + b[i]); },
  mkt() { const i = Math.floor(R() * 5), h = .6 + i * .62, p = [(R() - .5) * .58, R() * h, (R() - .5) * .58], s = Math.floor(R() * 5); if (s < 4) p[s < 2 ? 0 : 2] = s % 2 ? .29 : -.29; else p[1] = h; return [p[0] - 1.9 + i * .95, p[1] - 1.5, p[2]]; } };

function start() {
  const T = THREE, canvas = $('sky'), gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 60), world = new T.Group(); scene.add(world);
  const small = innerWidth < 760, N = small ? 1800 : 3600;
  scene.add(new T.HemisphereLight(0xEEEDFE, 0x26215C, 1.5));
  const key = new T.DirectionalLight(0xffffff, 3); key.position.set(-3, 5, 6); scene.add(key);
  const rim = new T.PointLight(0x5DCAA5, 40); rim.position.set(3, -2, 2); scene.add(rim);

  const logo = new T.Group(), skin = new T.MeshPhysicalMaterial({ color: 0xEEEDFE, roughness: .28, metalness: .1, clearcoat: 1, clearcoatRoughness: .2 });
  const V = (x, y) => new T.Vector3((x - 50) * .031, (52 - y) * .031, 0), joint = [V(16, 84), V(50, 18), V(84, 84)];
  joint.forEach(p => { const m = new T.Mesh(new T.SphereGeometry(.186, 32, 24), skin); m.position.copy(p); logo.add(m); });
  [0, 1].forEach(i => { const a = joint[i], b = joint[i + 1], d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(.186, .186, d.length(), 40), skin); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); logo.add(m); });
  const dot = new T.Mesh(new T.SphereGeometry(.31, 40, 30), new T.MeshPhysicalMaterial({ color: 0x5DCAA5, emissive: 0x1D9E75, emissiveIntensity: .55, roughness: .2, clearcoat: 1 })); dot.position.copy(V(50, 70)); logo.add(dot);
  world.add(logo);

  const pos = new Float32Array(N * 3), from = new Float32Array(N * 3), to = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const tones = [0x5DCAA5, 0x5DCAA5, 0xEEEDFE, 0x9C95F0, 0x9C95F0].map(c => new T.Color(c));
  for (let i = 0; i < N; i++) { tones[i % 5].toArray(col, i * 3); pos.set(SHAPE.logo(), i * 3); } to.set(pos); from.set(pos);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  const sp = document.createElement('canvas'); sp.width = sp.height = 64; const c = sp.getContext('2d'); c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 29, 0, 7); c.fill();
  const cloud = new T.Points(geo, new T.PointsMaterial({ size: small ? .07 : .062, map: new T.CanvasTexture(sp), vertexColors: true, alphaTest: .5 })); cloud.frustumCulled = false; world.add(cloud);

  let k = 1, cur = 'logo', grow = 1, seen = true, frame = 0, last = 0, held = 0, spin = 0, px = 0, py = 0;
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(8.6, 7.8 / cam.aspect); cam.updateProjectionMatrix(); if (!frame) draw(0); }
  function draw(dt, real = dt) {
    if (k < 1) { k = still.matches ? 1 : Math.min(1, k + real / 1.5); for (let i = 0; i < N; i++) { const e0 = Math.min(1, Math.max(0, k * 1.5 - (i % 97) / 97 * .5)), e = e0 < .5 ? 4 * e0 ** 3 : 1 - ((2 - 2 * e0) ** 3) / 2, s = Math.sin(e0 * Math.PI) * .7; for (let j = 0; j < 3; j++) { const n = i * 3 + j; pos[n] = from[n] + (to[n] - from[n]) * e + s * Math.sin(i * 12.9 + j * 4.1); } } geo.attributes.position.needsUpdate = true; }
    const want = cur === 'logo' ? 1 : 0; grow = still.matches ? want : grow + (want - grow) * Math.min(1, dt * 6); logo.scale.setScalar(Math.max(.0001, grow)); logo.visible = grow > .01;
    spin += dt * .35; world.rotation.y = Math.sin(spin) * .55 + px * .5; world.rotation.x = .1 + py * .3; cloud.rotation.y = cur === 'logo' ? spin * .7 : cloud.rotation.y * (1 - Math.min(1, dt * 4));
    dot.position.y = V(50, 70).y + Math.sin(spin * 5) * .05;
    gl.render(scene, cam);
  }
  function loop(t) { const real = (t - last) / 1000, dt = Math.min(.05, real); last = t; draw(dt, Math.min(.5, real)); held += Math.min(.5, real); if (auto && held > 5) { held = 0; press(PICKS[(PICKS.findIndex(p => p[0] === cur) + 1) % PICKS.length][0]); } frame = requestAnimationFrame(loop); }
  function run() { const go = playing && seen && !document.hidden; if (go && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); } if (!go && frame) { cancelAnimationFrame(frame); frame = 0; } }
  choose = key => { if (key === cur && k === 1) return; cur = key; held = 0; from.set(pos); for (let i = 0; i < N; i++) to.set(SHAPE[key](), i * 3); k = 0; if (!frame) { k = .999; grow = key === 'logo' ? 1 : 0; cloud.rotation.y = 0; draw(.01); } };
  $('pause').addEventListener('click', e => { playing = !playing; e.target.textContent = playing ? 'Pause' : 'Play'; run(); });
  if (still.matches) $('pause').textContent = 'Play';
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
  document.addEventListener('visibilitychange', run);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }).observe(canvas);
  new ResizeObserver(size).observe(canvas);
  canvas.parentNode.classList.add('on'); size(); run();
}
press('logo');
try { start(); } catch (e) { $('pause').hidden = true; console.warn('3D is not available here, showing the flat logo.', e); }
}
