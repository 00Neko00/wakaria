// Lagoon Rally: 3D shell-buggy racing around an island (three.js).
{
const { clamp, lerp, rand, circle, rr, poly, grad } = BG;
const TR = [
  { n: 'Lagoon loop', sky: 0x7fd6f0, fog: 0xbdebf2, sea: 0x18a8b8, sand: 0xffdf9e, grass: 0x6cc26a, road: 0x4c5a78, sun: 0xfff3d6, amb: 1, hills: 7, p: [[0, 120], [90, 110], [135, 50], [95, 0], [140, -60], [80, -125], [0, -95], [-70, -130], [-135, -70], [-90, 0], [-130, 70], [-70, 115]] },
  { n: 'Sunset ridge', sky: 0xff9a6b, fog: 0xffc29a, sea: 0xd9607a, sand: 0xffc98a, grass: 0xc9793f, road: 0x5a3f5c, sun: 0xffc08a, amb: .85, hills: 15, p: [[20, 130], [100, 90], [70, 30], [130, -20], [120, -100], [40, -70], [-20, -130], [-100, -110], [-60, -40], [-135, 0], [-110, 80], [-50, 60], [-40, 125]] },
  { n: 'Lantern night', sky: 0x142a52, fog: 0x1d3a66, sea: 0x0f5c78, sand: 0x7f86b8, grass: 0x2f7a78, road: 0x2a2f55, sun: 0xa9c4ff, amb: .75, hills: 11, night: 1, p: [[-10, 135], [70, 125], [60, 60], [130, 60], [135, -30], [70, -50], [100, -125], [10, -120], [-10, -50], [-70, -100], [-135, -60], [-80, 10], [-130, 90], [-80, 140]] }
];
const CAST = [['You', 0xff5a3c, 0xffd23f], ['Momo', 0x2fb7a8, 0xfff1d0], ['Tiko', 0xffc21f, 0xe8486a], ['Bub', 0x5b7cf0, 0xffb3c7], ['Nari', 0xf07ab8, 0x3b3f6b], ['Okta', 0x86c440, 0xff8a2a]];
const LAPS = 3, RW = 9, ord = n => n + (['st', 'nd', 'rd'][n - 1] || 'th');
BG.add({
  id: 'lagoon-rally', ctl: { mouse: 'Hold the mouse button on the left or right side to steer. Click Boost when it is full.', keys: 'Left and Right arrows (or A and D) steer. Space is boost, Down is brake.' }, wide: 1, name: 'Lagoon Rally', ink: '#ffffff', tag: '3D shell-buggy racing, three island tracks',
  goal: 'Three laps, six racers. Grab pearls to fill your boost and hit the arrow pads.', allOpen: true,
  pc: 'Left and Right (or A and D) to steer, Space to boost, Down to brake.', phone: 'Hold the left or right side of the screen to steer. Press Boost when it is full.',
  levels: TR.map(t => t.n), lib: 'lib/three.min.js', libName: 'THREE', fmt: n => { const s = n / 1000; return `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`; },
  music: { bpm: 138, root: 60, chords: [0, 5, 7, 5], scale: [0, 4, 7, 9, 12], seed: 5, wave: 'square', v: .016, drum: 1 },
  poster(c, w, h, t) {
    const hz = h * .42; c.fillStyle = grad(c, 0, hz, '#38b9dc', '#c5f0ee'); c.fillRect(0, 0, w, hz + 1); circle(c, w * .8, hz * .45, h * .09, '#fff6d6');
    c.fillStyle = '#149aae'; c.fillRect(0, hz, w, h); c.fillStyle = '#5cc27a'; c.beginPath(); c.ellipse(w * .25, hz + 4, w * .24, h * .15, 0, Math.PI, 0); c.fill(); c.fillStyle = '#3ea56c'; c.beginPath(); c.ellipse(w * .37, hz + 4, w * .16, h * .09, 0, Math.PI, 0); c.fill();
    const X = (k, s) => w * (.56 + .2 * Math.sin(k * 2.4) * (1 - k)) + s * w * .6 * k * k + s * w * .012, Y = k => hz + (h - hz) * k * k * 1.05;
    const strip = (a, b, l, r, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(X(a, l), Y(a)); c.lineTo(X(a, r), Y(a)); c.lineTo(X(b, r), Y(b)); c.lineTo(X(b, l), Y(b)); c.fill(); };
    for (let i = 0; i < 30; i++) { const a = i / 30, b = (i + 1.4) / 30; strip(a, b, -1.7, 1.7, '#ffdf9e'); const q = Math.floor(i / 2 - t * 6) & 1; strip(a, b, -1.1, 1.1, q ? '#ff5a3c' : '#fff'); strip(a, b, -1, 1, '#4c5a78'); if (q) strip(a, b, -.03, .03, '#fff'); }
    const palm = (x, y, s) => { c.strokeStyle = '#8a5a3a'; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8 * s, y - 40 * s, x + 20 * s, y - 75 * s); c.stroke(); for (let i = 0; i < 7; i++) { const a = -2.9 + i * .46 + Math.sin(t * 1.5 + i) * .05; c.fillStyle = i % 2 ? '#2c8f5b' : '#4fbf6e'; c.beginPath(); c.moveTo(x + 20 * s, y - 75 * s); c.quadraticCurveTo(x + (20 + Math.cos(a) * 30) * s, y - (95 - Math.sin(a) * 20) * s, x + (20 + Math.cos(a) * 52) * s, y + (-62 + Math.sin(a) * 26) * s); c.quadraticCurveTo(x + (20 + Math.cos(a) * 22) * s, y - (78 - Math.sin(a) * 20) * s, x + 20 * s, y - 75 * s); c.fill(); } };
    const u = Math.min(h / 260, w / 300); palm(w * .06, h * .62, 1.25 * u); palm(w * .93, h * .7, 1.35 * u);
    const bug = (x, y, s, a, b) => { c.save(); c.translate(x, y + Math.sin(t * 16 + x) * s); c.scale(s, s); c.fillStyle = 'rgba(20,20,50,.3)'; c.beginPath(); c.ellipse(0, 18, 44, 8, 0, 0, 7); c.fill(); rr(c, -41, -4, 17, 25, 6, '#1f1b2e'); rr(c, 24, -4, 17, 25, 6, '#1f1b2e'); circle(c, 0, -33, 14, b); circle(c, -11, -46, 6, b); circle(c, 11, -46, 6, b); c.fillStyle = a; c.beginPath(); c.ellipse(0, 9, 34, 36, 0, Math.PI, 0); c.fill(); rr(c, -34, 4, 68, 12, 6, a); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.5; for (const i of [-20, -7, 7, 20]) { c.beginPath(); c.moveTo(i * .3, 8); c.lineTo(i, -18 + Math.abs(i) * .4); c.stroke(); } circle(c, -24, 9, 4, '#fff1a8'); circle(c, 24, 9, 4, '#fff1a8'); c.restore(); };
    bug(w * .64, h * .5, .42 * u, '#2fb7a8', '#fff1d0'); bug(w * .5, h * .6, .66 * u, '#5b7cf0', '#ffb3c7'); bug(w * .74 + Math.sin(t) * 6, h * .76, 1.15 * u, '#ff5a3c', '#ffd23f');
    c.fillStyle = grad(c, h * .55, h, '#0b3a5a00', '#0b3a5add'); c.fillRect(0, h * .55, w, h * .45);
  },
  create(api, { level }) {
    const T3 = THREE, D = TR[level], cv = document.getElementById('gl'), N = 480, V = (x, y, z) => new T3.Vector3(x, y, z);
    const R = BG.gl ??= new T3.WebGLRenderer({ canvas: cv, antialias: true }); cv.style.visibility = 'visible';
    const sc = new T3.Scene(); sc.background = new T3.Color(D.sky); sc.fog = new T3.Fog(D.fog, 90, 420);
    const cam = new T3.PerspectiveCamera(62, 1, .5, 900), rnd = BG.rng(level * 99 + 7), mats = {}, mat = (col, o = {}) => mats[col + JSON.stringify(o)] ??= new T3.MeshLambertMaterial({ color: col, flatShading: true, ...o });
    sc.add(new T3.HemisphereLight(0xffffff, D.sand, .62 * D.amb)); const sun = new T3.DirectionalLight(D.sun, .62 * D.amb); sun.position.set(80, 140, 60); sc.add(sun);
    const mesh = (g, m, x = 0, y = 0, z = 0, p = sc) => { const o = new T3.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
    // track samples
    const S = 1.25, curve = new T3.CatmullRomCurve3(D.p.map(([x, z], i) => V(x * S, 3 + D.hills * (.5 + .5 * Math.sin(i * 1.9 + level)), z * S)), true, 'catmullrom', .5);
    const len = curve.getLength(); curve.arcLengthDivisions = 1200; curve.updateArcLengths();
    const P = [], Tn = [], Sd = []; for (let i = 0; i < N; i++) { P.push(curve.getPointAt(i / N)); const q = curve.getTangentAt(i / N); Tn.push(q); Sd.push(V(q.z, 0, -q.x).normalize()); }
    const at = (d, side = 0, out = V()) => { const f = ((d / len % 1) + 1) % 1 * N, i = Math.floor(f), j = (i + 1) % N, k = f - i; return out.lerpVectors(P[i], P[j], k).addScaledVector(Sd[i], side * (1 - k)).addScaledVector(Sd[j], side * k); };
    const dirAt = d => Tn[Math.floor(((d / len % 1) + 1) % 1 * N)];
    const ribbon = (a, b, y, col) => { const v = [], c = [], ix = [], k = new T3.Color(); for (let i = 0; i < N; i++) { for (const s of [a, b]) v.push(P[i].x + Sd[i].x * s, P[i].y + y, P[i].z + Sd[i].z * s); k.set(col(i)); c.push(k.r, k.g, k.b, k.r, k.g, k.b); const n = i * 2, m = (i + 1) % N * 2; ix.push(n, n + 1, m, n + 1, m + 1, m); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide })); };
    ribbon(-RW, RW, .12, i => i % 8 < 4 ? D.road : new T3.Color(D.road).multiplyScalar(.93)); for (const s of [-1, 1]) ribbon(s * RW, s * (RW + 1.3), .26, i => i % 6 < 3 ? 0xff5a3c : 0xffffff);
    const dash = []; for (let i = 0; i < N; i += 8) dash.push(i); const dg = new T3.PlaneGeometry(.45, 3.4).rotateX(-Math.PI / 2), dm = new T3.InstancedMesh(dg, new T3.MeshBasicMaterial({ color: 0xffffff }), dash.length), o3 = new T3.Object3D();
    const place = (o, i, side, y, sc1 = 1) => { o.position.copy(P[i]).addScaledVector(Sd[i], side); o.position.y += y; o.rotation.set(0, Math.atan2(Tn[i].x, Tn[i].z), 0); o.scale.setScalar(sc1); o.updateMatrix(); };
    dash.forEach((i, k) => { place(o3, i, 0, .2); dm.setMatrixAt(k, o3.matrix); }); sc.add(dm);
    // island ground follows the road
    const near = (x, z) => { let b = 1e9, bi = 0; for (let i = 0; i < N; i += 3) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < b) { b = d; bi = i; } } return [Math.sqrt(b), bi]; };
    const land = (x, z) => { const [d, i] = near(x, z), e = clamp((d - RW - 3) / 32, 0, 1), k = e * e * (3 - 2 * e), hill = 5 + D.hills * .7 * (Math.sin(x * .035 + level) + Math.cos(z * .04)) + 4 * Math.sin(x * .11) * Math.cos(z * .09), sea = clamp((d - 30) / 40, 0, 1), r = Math.hypot(x, z); return [lerp(P[i].y - .35, lerp(hill, -7, r > 110 ? sea : 0), k), d]; };
    const SZ = 520, SG = 130, gg = new T3.PlaneGeometry(SZ, SZ, SG, SG).rotateX(-Math.PI / 2), gp = gg.attributes.position, gc = [], cS = new T3.Color(D.sand), cG = new T3.Color(D.grass), cR = new T3.Color(D.grass).multiplyScalar(.78), k3 = new T3.Color();
    for (let i = 0; i < gp.count; i++) { const [y, d] = land(gp.getX(i), gp.getZ(i)); gp.setY(i, y); k3.copy(d < RW + 5 || y < 2.4 ? cS : y > 13 ? cR : cG).multiplyScalar(.95 + rnd() * .1); gc.push(k3.r, k3.g, k3.b); }
    gg.setAttribute('color', new T3.Float32BufferAttribute(gc, 3)); gg.computeVertexNormals(); mesh(gg, new T3.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const sea = mesh(new T3.CircleGeometry(800, 48).rotateX(-Math.PI / 2), new T3.MeshLambertMaterial({ color: D.sea, transparent: true, opacity: .9 }), 0, 0, 0);
    // props, drawn as instances
    const spots = []; for (let i = 0; i < 900 && spots.length < 170; i++) { const x = rand2(-190, 190), z = rand2(-190, 190), [y, d] = land(x, z); if (d > RW + 7 && y > 1.2) spots.push([x, y, z, .8 + rnd() * .8, rnd() * 6.3, rnd()]); } function rand2(a, b) { return a + rnd() * (b - a); }
    const inst = (g, m, list, f) => { if (!list.length) return; const q = new T3.InstancedMesh(g, m, list.length); list.forEach((s, i) => { o3.position.set(s[0], s[1], s[2]); o3.rotation.set(0, s[4], 0); o3.scale.setScalar(s[3]); f?.(o3, s); o3.updateMatrix(); q.setMatrixAt(i, o3.matrix); }); q.frustumCulled = false; sc.add(q); };
    const palms = spots.filter(s => s[5] < .55), rocks = spots.filter(s => s[5] >= .55 && s[5] < .75), bush = spots.filter(s => s[5] >= .75);
    const leaf = new T3.ConeGeometry(.75, 5.2, 3).rotateX(Math.PI / 2).scale(1, .3, 1).translate(0, 0, 2.4), lv = [], tmp = [];
    for (let i = 0; i < 7; i++) { const g = leaf.clone().rotateX(.35).rotateY(i / 7 * 6.28).translate(0, 8, 0).toNonIndexed(); tmp.push(...g.attributes.position.array); g.dispose(); } const lg = new T3.BufferGeometry(); lg.setAttribute('position', new T3.Float32BufferAttribute(tmp, 3)); lg.computeVertexNormals();
    inst(new T3.CylinderGeometry(.28, .55, 8.4, 6).translate(0, 4, 0), mat(0x9a6a45), palms); inst(lg, mat(D.night ? 0x3fae92 : level ? 0x5f8a3a : 0x2fa35e, { side: T3.DoubleSide }), palms);
    inst(new T3.DodecahedronGeometry(1.7), mat(0x9a90a8), rocks); inst(new T3.IcosahedronGeometry(1.5, 0), mat(level === 1 ? 0xe8733f : D.night ? 0x8a6be0 : 0xf07a9a), bush);
    // start arch, lanterns, pads, pearls
    const arch = new T3.Group(); place(arch, 0, 0, 0); sc.add(arch); for (const s of [-1, 1]) mesh(new T3.CylinderGeometry(.6, .8, 10, 8), mat(0xffffff), s * (RW + 2.4), 5, 0, arch); mesh(new T3.BoxGeometry(RW * 2 + 6, 2.6, .8), mat(0xff5a3c), 0, 10, 0, arch); for (let i = 0; i < 11; i++) mesh(new T3.BoxGeometry(1, 1, .9), mat(i % 2 ? 0x1f1b2e : 0xffffff), -9.5 + i * 1.9, 10, 0, arch); for (let i = 0; i < 18; i++) mesh(new T3.PlaneGeometry(1, 2).rotateX(-Math.PI / 2), mat(i % 2 ? 0x1f1b2e : 0xffffff), -8.5 + i, .24, 0, arch);
    const posts = []; for (let i = 6; i < N; i += D.night ? 12 : 24) for (const s of [-1, 1]) { const p = P[i].clone().addScaledVector(Sd[i], s * (RW + 2.6)); posts.push([p.x, p.y, p.z, 1, 0]); }
    inst(new T3.CylinderGeometry(.14, .2, 3.4, 5).translate(0, 1.5, 0), mat(0xfff1d0), posts); inst(new T3.SphereGeometry(.62, 8, 6).translate(0, 3.5, 0), new T3.MeshBasicMaterial({ color: D.night ? 0xffd98a : 0xff8a5c }), posts);
    const pads = [.17, .41, .63, .86].map((f, i) => { const g = new T3.Group(), k = Math.floor(f * N), side = i % 2 ? 4 : -4; place(g, k, side, .3); g.rotation.x = 0; const sh = new T3.Shape([[-2, -1], [0, 1], [2, -1], [2, .2], [0, 2.2], [-2, .2]].map(([x, y]) => new T3.Vector2(x, y))), ge = new T3.ShapeGeometry(sh).rotateX(Math.PI / 2); for (const z of [-2.6, 0, 2.6]) mesh(ge, new T3.MeshBasicMaterial({ color: 0xffe14d, side: T3.DoubleSide }), 0, 0, z, g); sc.add(g); return { d: f * len, side, g }; });
    const pearls = [], pg = new T3.SphereGeometry(.75, 12, 8), pm = new T3.MeshLambertMaterial({ color: 0xffffff, emissive: 0xff9fc4, emissiveIntensity: .45 });
    for (let i = 0; i < 11; i++) { const d0 = (i + .6) / 11 * len, side = [-5, 0, 5][Math.floor(rnd() * 3)]; for (let j = 0; j < 4; j++) { const d = d0 + j * 5, p = at(d, side); pearls.push({ d, side, m: mesh(pg, pm, p.x, p.y + 1.3, p.z), off: 0 }); } }
    // buggies
    const wheelG = new T3.CylinderGeometry(.72, .72, .6, 10).rotateZ(Math.PI / 2), shellG = new T3.SphereGeometry(1.7, 10, 6, 0, 6.3, 0, Math.PI / 2), shG = new T3.CircleGeometry(2.4, 16).rotateX(-Math.PI / 2), shM = new T3.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false });
    const buggy = (a, b, k) => { const g = new T3.Group(), B = new T3.Group(); g.add(B); const s = mesh(shellG, mat(a), 0, .75, -.35, B); s.scale.set(1, .95, 1.35); mesh(new T3.BoxGeometry(2.9, .5, 4.4), mat(a), 0, .7, 0, B); mesh(new T3.BoxGeometry(2.2, .35, .5), mat(0xffffff), 0, .7, 2.3, B); for (const i of [-2, -1, 0, 1, 2]) { const r = mesh(new T3.TorusGeometry(1.72, .09, 4, 10, Math.PI), mat(0xffffff), 0, .75, -.35, B); r.scale.set(1, .97, 1); r.rotation.y = Math.PI / 2 + i * .42; r.scale.x = 1.33 - Math.abs(i) * .09; }
      const hd = mesh(new T3.SphereGeometry(.85, 10, 8), mat(b), 0, 2.75, .35, B); for (const q of [-1, 1]) { const e = mesh(k % 3 === 1 ? new T3.ConeGeometry(.34, .9, 6) : k % 3 === 2 ? new T3.CylinderGeometry(.12, .12, .9, 5) : new T3.SphereGeometry(.36, 7, 5), mat(b), q * .55, .75, 0, hd); mesh(new T3.SphereGeometry(.2, 6, 5), mat(0xffffff), q * .32, .15, .72, hd); mesh(new T3.SphereGeometry(.11, 5, 4), mat(0x1f1b2e), q * .32, .15, .9, hd); mesh(new T3.SphereGeometry(.24, 6, 5), new T3.MeshBasicMaterial({ color: 0xfff1a8 }), q * .95, .85, 2.25, B); if (k % 3 === 2) mesh(new T3.SphereGeometry(.24, 6, 5), mat(0xffffff), 0, .5, 0, e); }
      const wh = []; for (const x of [-1.65, 1.65]) for (const z of [-1.45, 1.5]) { const w = new T3.Group(); w.position.set(x, .62, z); g.add(w); mesh(wheelG, mat(0x1f1b2e), 0, 0, 0, w); mesh(new T3.BoxGeometry(.64, .5, .5), mat(0xffffff), 0, 0, 0, w); wh.push(w); }
      const fl = mesh(new T3.ConeGeometry(.6, 2.6, 7).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ color: 0xffc02e }), 0, .9, -3.4, B); fl.visible = false; mesh(shG, shM, 0, .2, 0, g); sc.add(g); return { g, B, wh, fl, hd }; };
    const cars = CAST.map(([n, a, b], i) => ({ n, col: '#' + a.toString(16).padStart(6, '0'), ...buggy(a, b, i), d: 0, side: 0, v: 0, sk: rand(.955, 1.0) - i * .004, ph: rand(6), done: 0, off: 0 }));
    cars.forEach((c, i) => { const slot = i === 0 ? 5 : i - 1; c.d = 30 - slot * 6; c.side = slot % 2 ? 4 : -4; });
    const me = cars[0], pos = at(me.d, me.side); let gone = false, hd = Math.atan2(dirAt(me.d).x, dirAt(me.d).z), idx = Math.floor(me.d / len * N), steer = 0, boost = 35, bT = 0, time = 0, cd = 3.2, beep = 4, lap = 1, W, H, first = true, shake = 0, endT = 0, finished = false, place1 = 6, wrong = 0, eng = 0, vis = 0, fov = 62; const K = {}, tch = new Map(), camP = V(), camL = V(), tmpV = V(), sparks = [];
    const btn = api.button('Boost', () => go(), null, { mouse: 'Click', keys: 'Space' }), spG = new T3.OctahedronGeometry(.35);
    for (let i = 0; i < 26; i++) { const m = mesh(spG, new T3.MeshBasicMaterial({ color: i % 2 ? 0xffc02e : 0xffffff })); m.visible = false; sparks.push({ m, t: 0, v: V() }); }
    const spark = (p, n, sp = 7) => { for (const s of sparks) if (s.t <= 0 && n-- > 0) { s.t = .5; s.m.visible = true; s.m.position.copy(p); s.v.set(rand(-sp, sp), rand(2, sp), rand(-sp, sp)); } };
    const go = () => { if (cd <= 0 && boost >= 30 && bT <= 0 && !finished) { bT = .5 + boost / 100 * 1.7; boost = 0; api.noise(.7, { v: .25, f: 400, to: 3000 }); api.tone(200, .5, { type: 'sawtooth', v: .07, to: 700 }); } };
    const self = {
      dbg: { me, cars, len, get idx() { return idx; }, dirAt, pos, get hd() { return hd; }, K },
      resize(w, h) { W = w; H = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.setSize(w, h, false); cam.aspect = w / h; },
      ctl() { tch.clear(); for (const k in K) K[k] = false; },
      down(p) { tch.set(p.id, p.x < W / 2 ? -1 : 1); }, move(p) { if (tch.has(p.id)) tch.set(p.id, p.x < W / 2 ? -1 : 1); }, up(p) { tch.delete(p.id); },
      key(k, d) { K[k] = d; if (d && k === 'Space') go(); },
      update(dt) {
        time += dt; if (cd > 0) { cd -= dt; const n = Math.ceil(cd); if (n < beep && n <= 3) { beep = n; api.tone(n > 0 ? 440 : 880, .25, { type: 'square', v: .08 }); } }
        const racing = cd <= 0; let inp = 0; if (K.ArrowLeft || K.KeyA) inp--; if (K.ArrowRight || K.KeyD) inp++; for (const v of tch.values()) inp += v; inp = clamp(inp, -1, 1); if (finished) inp = 0;
        steer = lerp(steer, inp, 1 - Math.exp(-dt * 9));
        // player: free driving, kept near the road
        let b = 1e9, bi = idx; for (let j = -14; j <= 14; j++) { const i = (idx + j + N) % N, d = (P[i].x - pos.x) ** 2 + (P[i].z - pos.z) ** 2; if (d < b) { b = d; bi = i; } } let di = bi - idx; if (di > N / 2) di -= N; if (di < -N / 2) di += N; idx = bi;
        const rel = tmpV.copy(pos).sub(P[idx]), along = rel.x * Tn[idx].x + rel.z * Tn[idx].z, side = rel.x * Sd[idx].x + rel.z * Sd[idx].z; const nd = idx / N * len + along; let dd = nd - ((me.d % len) + len) % len; if (dd > len / 2) dd -= len; if (dd < -len / 2) dd += len; me.d += dd; me.side = side;
        const road = Math.atan2(Tn[idx].x, Tn[idx].z); let ad = road - hd; ad = Math.atan2(Math.sin(ad), Math.cos(ad)); const offr = Math.abs(side) > RW + 1; bT = Math.max(0, bT - dt);
        const mx = (offr ? 24 : 45) + (bT > 0 ? 21 : 0); me.v = racing ? lerp(me.v, (K.ArrowDown || K.KeyS) ? 8 : finished ? 26 : mx, 1 - Math.exp(-dt * (me.v > mx ? 2.4 : bT > 0 ? 3 : 1.15))) : 0;
        hd -= steer * dt * 2.05 * clamp(me.v / 22, 0, 1); if (racing) hd += ad * dt * (finished ? 4 : Math.abs(inp) < .1 ? 1.5 : .25); if (finished) hd -= clamp(-side * .02, -.3, .3) * dt * 3;
        pos.x += Math.sin(hd) * me.v * dt; pos.z += Math.cos(hd) * me.v * dt; if (Math.abs(side) > 19) { const q = (Math.abs(side) - 19) * Math.sign(side); pos.addScaledVector(Sd[idx], -q); me.v *= 1 - dt * 2; hd += ad * dt * 3; }
        wrong = racing && Math.abs(ad) > 2.2 ? wrong + dt : 0; if (wrong > .8) { hd += ad; wrong = 0; }
        const gy = at(me.d, clamp(side, -RW, RW), tmpV).y - (offr ? .3 : 0); pos.y = lerp(pos.y, gy, 1 - Math.exp(-dt * 14));
        if (racing && !finished) boost = Math.min(100, boost + dt * (2.5 + Math.abs(steer) * 5));
        // rivals follow the road
        cars.forEach((c, i) => { if (!i) return; if (racing) { const gap = me.d - c.d, bend = 1 - Math.min(.16, Math.abs(dirAt(c.d).angleTo(dirAt(c.d + 16))) * .3), tgt = (46.3 + level * .9) * c.sk * bend + clamp(gap * .07, -5, 11) + (Math.sin(time * .5 + c.ph) > .86 ? 8 : 0); c.v = lerp(c.v, c.done ? 25 : tgt, 1 - Math.exp(-dt * 1.3)); c.d += c.v * dt; } const want = Math.sin(time * .35 + c.ph) * 5.6; let av = 0; for (const o of cars) if (o !== c) { const q = o.d - c.d; if (Math.abs(q) < 7 && Math.abs(o.side - c.side) < 3.6) av += (c.side >= o.side ? 1 : -1) * (o === me ? 3 : 5); } c.side = clamp(c.side + (clamp((want - c.side) * .5, -2, 2) + av) * dt, -7, 7); });
        for (let i = 1; i < cars.length; i++) { const c = cars[i], q = c.d - me.d, s = me.side - c.side; if (Math.abs(q) < 4 && Math.abs(s) < 3.1 && racing) { pos.addScaledVector(Sd[idx], (s >= 0 ? 1 : -1) * (3.1 - Math.abs(s)) * .5); c.side -= (s >= 0 ? 1 : -1) * (3.1 - Math.abs(s)) * .5; if (vis <= 0) { vis = .4; shake = .4; api.noise(.12, { v: .2, f: 500 }); spark(pos, 5); } if (q > 0) me.v = Math.min(me.v, c.v + 7); } } vis -= dt;
        const lm = ((me.d % len) + len) % len; for (const p of pearls) { if (p.off > 0) { p.off -= dt; p.m.visible = p.off <= 0; continue; } p.m.position.y = P[Math.floor(p.d / len * N) % N].y + 1.4 + Math.sin(time * 3 + p.d) * .25; if (Math.abs(p.d % len - lm) < 2.4 && Math.abs(p.side - side) < 2.6) { p.off = 8; p.m.visible = false; boost = Math.min(100, boost + 9); api.tone(880 + boost * 6, .1, { type: 'triangle', v: .13 }); spark(p.m.position, 3); } }
        for (const p of pads) if (Math.abs(p.d - lm) < 4 && Math.abs(p.side - side) < 3 && bT < .4 && racing && !finished) { bT = 1.1; api.noise(.5, { v: .2, f: 500, to: 3000 }); shake = .3; }
        for (const s of sparks) if (s.t > 0) { s.t -= dt; s.v.y -= 20 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += dt * 9; if (s.t <= 0) s.m.visible = false; }
        const nl = clamp(Math.floor(me.d / len) + 1, 1, LAPS); if (nl > lap) { lap = nl; api.toast(lap === LAPS ? 'Final lap!' : 'Lap ' + lap); api.sfx.good(); }
        if (!finished) { place1 = 1 + cars.filter(c => c !== me && c.d > me.d).length; if (racing) endT += dt; if (me.d >= len * LAPS) { finished = true; const pl = place1; btn.disabled = true; setTimeout(() => gone || api.end({ win: pl <= 3, stars: pl <= 3 ? 4 - pl : 0, title: pl === 1 ? 'You won the race!' : `You came ${ord(pl)}`, score: Math.round(endT * 1000), low: true, key: 'best' + level, text: pl > 3 ? 'Finish in the top three to earn stars.' : 'Your time.' }), 1400); } } for (const c of cars) if (c !== me && c.d >= len * LAPS) c.done = 1;
        eng -= dt; if (racing && eng <= 0 && !finished) { eng = .09; api.tone(58 + me.v * 1.7 + (bT > 0 ? 30 : 0), .13, { type: 'sawtooth', v: .022 }); }
        btn.disabled = boost < 30 || finished; btn.style.boxShadow = `inset 0 ${-96 * boost / 100}px 0 ${boost >= 30 ? '#e03c20' : '#7a6a8c'}`; api.hud([['Place', ord(place1)], ['Lap', `${lap}/${LAPS}`], ['Time', BG.games.find(g => g.id === 'lagoon-rally').fmt(endT * 1000)]]); self.anim(dt);
      },
      idle(dt) { self.update(dt); },
      anim(dt) {
        const f = t => 1 - Math.exp(-dt * t);
        cars.forEach((c, i) => { let y; if (i) { at(c.d, c.side, c.g.position); const q = dirAt(c.d + 4); y = Math.atan2(q.x, q.z); let e = y - c.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); c.g.rotation.y += first ? e : e * f(7); c.B.rotation.z = lerp(c.B.rotation.z, clamp(e, -.2, .2), f(5)); } else { c.g.position.copy(pos); c.g.rotation.y = hd - steer * .22; c.B.rotation.z = steer * .13; c.hd.rotation.y = -steer * .5; c.fl.visible = bT > 0; c.fl.scale.setScalar(.8 + rand(.5)); } const T = dirAt(c.d); c.g.rotation.order = 'YXZ'; c.g.rotation.x = -Math.asin(clamp(T.y, -.5, .5)); c.B.position.y = Math.sin(time * 21 + i) * .035 * Math.min(1, c.v / 20); c.wh.forEach((w, j) => { w.rotation.x += c.v * dt * 1.4; }); });
        const back = H > W ? 13 : 10.5, tx = pos.x - Math.sin(hd) * back, tz = pos.z - Math.cos(hd) * back, ty = pos.y + (H > W ? 7 : 5.4); if (first) camP.set(tx, ty, tz); camP.x = lerp(camP.x, tx, f(8)); camP.y = lerp(camP.y, ty, f(6)); camP.z = lerp(camP.z, tz, f(8)); camL.set(pos.x + Math.sin(hd) * 9, pos.y + 1.4, pos.z + Math.cos(hd) * 9); shake = Math.max(0, shake - dt); const s = api.calm ? 0 : shake * .5; cam.position.set(camP.x + rand(-s, s), camP.y + rand(-s, s), camP.z); cam.lookAt(camL); fov = lerp(fov, (H > W ? 74 : 60) + (bT > 0 && !api.calm ? 13 : 0), f(4)); cam.fov = fov; cam.updateProjectionMatrix(); sea.position.y = Math.sin(time * .8) * .15; first = false;
      },
      draw(c) {
        R.render(sc, cam); c.clearRect(0, 0, W, H);
        const m = Math.min(120, W * .24), x0 = 14 + m / 2, y0 = 70 + m / 2, k = m / 380; c.save(); c.translate(x0, y0); c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < N; i += 6) c.lineTo(-P[i].x * k, -P[i].z * k); c.closePath(); c.strokeStyle = 'rgba(31,27,46,.75)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); for (let i = 5; i >= 0; i--) { const p = cars[i].g.position; circle(c, -p.x * k, -p.z * k, i ? 4 : 6.5, '#1f1b2e'); circle(c, -p.x * k, -p.z * k, i ? 3 : 5, cars[i].col); } c.restore();
        if (bT > 0 && !api.calm) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 16; i++) { const a = rand(6.3), r = Math.hypot(W, H) / 2, q = rand(.62, .8); c.moveTo(W / 2 + Math.cos(a) * r * q, H / 2 + Math.sin(a) * r * q); c.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } c.stroke(); }
        if (cd > -.7) { const n = Math.ceil(cd), s = n <= 0 ? 'Go!' : n > 3 ? '' : String(n), f = cd - Math.floor(cd); c.font = `400 ${90 + (n > 0 ? f * 50 : 20)}px "Bowlby One","Arial Black",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = '#1f1b2e'; c.strokeText(s, W / 2, H * .36); c.fillStyle = '#ffd23f'; c.fillText(s, W / 2, H * .36); }
      },
      destroy() { gone = true; sc.traverse(o => { o.geometry?.dispose(); if (o.material) o.material.dispose(); }); }
    };
    self.resize(api.W, api.H); self.anim(.016); return self;
  }
});
}
