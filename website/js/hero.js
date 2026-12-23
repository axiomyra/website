// 3D opening: a metro map. Six lines, 22 stations, one hub. The numbers come from the page (see LINE in website-source/build.js).
{
const $ = id => document.getElementById(id), MAP = JSON.parse($('map').textContent), stage = $('stage'), names = [...$('names').children];
const still = matchMedia('(prefers-reduced-motion:reduce)');
let playing = !still.matches, picked = null, held = null, place = flatPlace, wake = () => {};

// which line is lit up: the one under the pointer or keyboard focus, or each in turn
const pick = id => { if (picked === id) return; picked = id; const l = MAP.find(m => m.id === id); names.forEach(a => a.classList.toggle('on', a.dataset.line === id)); $('say').textContent = l ? l.say : 'Six lines, 22 departments, one company.'; wake(); };
names.forEach(a => { const id = a.dataset.line; ['pointerenter', 'focus'].forEach(e => a.addEventListener(e, () => { held = id; pick(id); })); ['pointerleave', 'blur'].forEach(e => a.addEventListener(e, () => { held = null; })); });

// name tags sit at the end of each line
function flatPlace(x, y) { const r = stage.getBoundingClientRect(), f = stage.querySelector('.flat').getBoundingClientRect(), s = Math.min(f.width / 12, f.height / 7.4); return [f.left - r.left + f.width / 2 + x * s, f.top - r.top + f.height / 2 - y * s]; }
function tags() { const w = stage.clientWidth; names.forEach((a, i) => { const p = MAP[i].pts, e = p[p.length - 1], [x, y] = place(e[0], e[1], i), h = a.offsetWidth / 2 + 6; a.style.transform = `translate(-50%,-50%) translate(${Math.min(w - h, Math.max(h, x)).toFixed(1)}px,${(y + (e[1] < -1.5 ? 1 : -1) * (w < 600 ? 27 : 40)).toFixed(1)}px)`; }); }

function start() {
  const T = THREE, canvas = $('sky'), gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }), small = innerWidth < 760;
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 80), world = new T.Group(); scene.add(world);
  scene.add(new T.HemisphereLight(0xffffff, 0xd8d8d8, 2.1));
  const sun = new T.DirectionalLight(0xffffff, 2); sun.position.set(-5, 8, 9); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 30 }); sun.shadow.radius = 5; scene.add(sun);
  const ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .17 })); ground.position.z = -.24; ground.receiveShadow = true; world.add(ground);

  const ink = new T.MeshStandardMaterial({ color: 0x111111, roughness: .45 }), white = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4 }), pale = new T.Color('#D4D4D4'), up = new T.Vector3(0, 1, 0);
  const add = (group, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  const pipe = (group, mat, a, b, r) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), m = add(group, new T.CylinderGeometry(r, r, d.length(), 24), mat, 0, 0, 0); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(up, d.normalize()); };
  const puck = (group, r, h, mat, x, y, z) => { add(group, new T.CylinderGeometry(r, r, h, 40), mat, x, y, z).rotation.x = Math.PI / 2; };

  const lines = MAP.map((l, n) => {
    const group = new T.Group(), base = new T.Color(l.c), mat = new T.MeshStandardMaterial({ color: base, roughness: .42 }); world.add(group);
    l.pts.forEach((p, i) => { add(group, new T.SphereGeometry(.17, 24, 16), mat, p[0], p[1], 0); if (i) pipe(group, mat, [...l.pts[i - 1], 0], [...p, 0], .17); });
    l.stops.forEach(([x, y]) => { puck(group, .27, .3, ink, x, y, .06); puck(group, .19, .34, white, x, y, .07); });
    const train = new T.Group(); add(train, new T.CapsuleGeometry(.115, .5, 8, 16), l.id === 'business' ? white : ink, 0, 0, 0).rotation.z = Math.PI / 2; group.add(train);
    const len = l.pts.slice(1).map((p, i) => Math.hypot(p[0] - l.pts[i][0], p[1] - l.pts[i][1]));
    return { l, group, mat, base, train, len, all: len.reduce((a, b) => a + b, 0), at: n * .37, lift: 0 };
  });
  // the hub, with the Axiomyra logo standing on it
  puck(world, .92, .34, ink, 0, 0, .08); puck(world, .76, .4, white, 0, 0, .09);
  const logo = new T.Group(), V = (x, y) => [(x - 50) * .021, (84 - y) * .021, 0], red = new T.MeshStandardMaterial({ color: 0xE6261F, roughness: .3 });
  [[16, 84], [50, 18], [84, 84]].forEach((p, i, all) => { add(logo, new T.SphereGeometry(.125, 24, 18), ink, ...V(...p)); if (i) pipe(logo, ink, V(...all[i - 1]), V(...p), .125); }); add(logo, new T.SphereGeometry(.21, 32, 24), red, ...V(50, 70));
  const TILT = -.62; logo.position.set(0, -.05, .42); logo.rotation.x = -TILT; world.add(logo);

  let frame = 0, last = 0, seen = true, px = 0, py = 0, turn = 0, clock = 0, w = 1, h = 1; const spot = new T.Vector3();
  place = (x, y, i) => { spot.set(x, y, lines[i].lift * .55 + .2); world.localToWorld(spot).project(cam); return [(spot.x + 1) / 2 * w, (1 - spot.y) / 2 * h]; };
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); cam.aspect = w / h; const t = 2 * Math.tan(14 * Math.PI / 180); cam.position.z = Math.max(11.9 / (t * cam.aspect), 6.9 / t) + .9; cam.updateProjectionMatrix(); if (!frame) draw(0); }
  function draw(dt) {
    turn += dt; const soft = dt ? Math.min(1, dt * 5) : 1;
    world.rotation.set(TILT + py * .16, 0, Math.sin(turn * .3) * .05 - px * .16); world.position.y = -.1;
    for (const s of lines) {
      const mine = picked === s.l.id; s.lift += ((mine ? 1 : 0) - s.lift) * soft; s.group.position.z = s.lift * .55; s.mat.color.lerp(picked && !mine ? pale : s.base, soft);
      s.at += dt * (mine ? .2 : .11); const u = s.at % 2, k = u < 1 ? u : 2 - u, e = k * k * (3 - 2 * k); let d = .95 + (s.all - .95) * e, i = 0; while (i < s.len.length - 1 && d > s.len[i]) d -= s.len[i++];
      const a = s.l.pts[i], b = s.l.pts[i + 1], q = d / s.len[i]; s.train.position.set(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, .3); s.train.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    }
    world.updateMatrixWorld(); gl.render(scene, cam); tags();
  }
  function loop(t) { const real = (t - last) / 1000; last = t; draw(Math.min(.05, real)); clock += Math.min(.5, real); if (!held && clock > 3.2) { clock = 0; const i = MAP.findIndex(m => m.id === picked) + 1; pick(i < MAP.length ? MAP[i].id : null); } if (held) clock = 0; frame = requestAnimationFrame(loop); }
  function run() { const go = playing && seen && !document.hidden; if (go && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); } if (!go && frame) { cancelAnimationFrame(frame); frame = 0; } }
  wake = () => { if (!frame) draw(0); };
  $('pause').addEventListener('click', e => { playing = !playing; e.target.textContent = playing ? 'Pause' : 'Play'; run(); });
  if (still.matches) $('pause').textContent = 'Play';
  else addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
  document.addEventListener('visibilitychange', run);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }).observe(canvas);
  new ResizeObserver(size).observe(canvas);
  size(); stage.classList.add('on'); run();
}
try { start(); } catch (e) { place = flatPlace; wake = () => {}; $('pause').hidden = true; new ResizeObserver(tags).observe(stage); tags(); console.warn('3D is not available here, showing the flat map.', e); }
if (document.fonts) document.fonts.ready.then(tags);
}
