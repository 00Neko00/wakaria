// Wildspring: rainforest animals spring from a hanging vine to break poachers' empty traps and set the caged animals free.
{
const { clamp, lerp, rand, rng } = BG;
const S = 60, G = .27778, VMAX = 17.2, AX = -4.55, AY = 1.7, DT = 1 / 60, PI = Math.PI;
// what each animal is like in the air. r: size in stage units, d: weight, hit: how hard it knocks
const ANI = {
  p: { k: 'pangolin', n: ['Pangolin', 'Tenggiling'], r: .34, d: .0027, hit: 1.15, tip: ['Tap in the air: it curls into a heavy ball.', 'Sentuh semasa di udara: ia bergulung jadi bola berat.'] },
  s: { k: 'squirrel', n: ['Flying squirrel', 'Tupai terbang'], r: .25, d: .0014, hit: .5, tip: ['Tap in the air to glide. It cuts ropes and opens cages with its teeth.', 'Sentuh semasa di udara untuk melayang. Ia potong tali dan buka sangkar dengan gigi.'] },
  f: { k: 'frog', n: ['Tree frog', 'Katak pokok'], r: .23, d: .0021, hit: 1.1, tip: ['It sticks where it lands. Tap a place and it springs there.', 'Ia melekat di tempat ia mendarat. Sentuh satu tempat dan ia lompat ke situ.'] },
  b: { k: 'beetle', n: ['Rhino beetle', 'Kumbang badak'], r: .24, d: .0046, hit: 1.1, tip: ['It drives through wood. Tap to open its wings and fly straight.', 'Ia tembus kayu. Sentuh untuk buka sayap dan terbang lurus.'] }
};
const HP = { T: 40, B: 24, M: 17, C: 15 }, DEN = { T: .0011, B: .0007, M: .0014, C: .0009 };
const SOLID = { S: 1, J: 1, F: 1, O: 1, N: 1 }, STILL = { S: 1, J: 1, F: 1 };
const ms = () => BG.api.loadFor('app', 'lang', 'en') === 'ms', T2 = (e, m) => ms() ? m : e;

BG.add({
  id: 'wildspring', rep: 1, wide: 1, name: 'Wildspring', tag: 'Spring rainforest animals and open the cages', line: 'Spring real rainforest animals from a vine and set the caged ones free.', ink: '#fff',
  get goal() { return T2('Open every cage. Pick an animal, pull the vine and let go.', 'Buka semua sangkar. Pilih haiwan, tarik akar dan lepaskan.'); },
  ctl: { mouse: 'Drag back and let go to spring. Click in the air for the animal\'s skill. Click a picture to pick an animal.', keys: 'Arrow keys aim and set the pull. Space springs, and Space again uses the skill. Keys 1 to 5 pick an animal.' },
  pc: 'Drag back and let go. Click in the air for the animal\'s skill.', phone: 'Pull back with your finger and let go. Tap in the air to use the animal\'s skill.',
  diffs: 1, levels: Array.from({ length: 1000 }, (_, i) => 'Level ' + (i + 1)), map: WILDLV.map, lib: 'lib/three.min.js', libName: 'THREE', libs: [['lib/matter.min.js', 'Matter']],
  poster(c, w, h, t) {
    const im = this.im ??= Object.assign(new Image(), { src: BG.art?.wild || '' }); if (!im.complete || !im.naturalWidth) { c.fillStyle = '#2c4a24'; c.fillRect(0, 0, w, h); im.onload ??= () => this.poster(c, w, h, t); return; }
    const k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (1.03 + .02 * Math.sin(t * .2)), W = im.naturalWidth * k, D = im.naturalHeight * k; c.drawImage(im, (w - W) * .5, (h - D) * .6, W, D); c.fillStyle = BG.grad(c, h * .5, h, '#0c180900', '#0c1809d9'); c.fillRect(0, h * .5, w, h * .5);
  },
  create(api, { level, diff }) {
    const T3 = THREE, M = Matter, { Bodies, Body, Composite } = M, di = Math.max(0, ['easy', 'normal', 'hard'].indexOf(diff)), L = WILDLV.level(di, level), wet = L.sky === 'rain', fails = api.loadFor('wildspring', 'fails' + ['', '-n', '-h'][di], {})[level] || 0, K = WILD.init(T3), { J, U, mat, v3 } = K, rd = rng(level * 31 + 7 + di * 9001), ph = Math.min(innerWidth, innerHeight) < 560, gl = document.getElementById('gl'), Rn = BG.gl ??= new T3.WebGLRenderer({ canvas: gl, antialias: true });
    gl.style.visibility = 'visible'; Rn.toneMapping = T3.NoToneMapping; Rn.outputEncoding = T3.LinearEncoding;
    const sc = new T3.Scene(), cam = new T3.PerspectiveCamera(30, 1, .5, 90), fin = new J.S.Finish(Rn), sh = K.shadow(Rn), life = K.LF ??= WILD.life(K), pals = K.PL ??= WILD.friends(K); sc.background = U.fogC.value.clone();
    const eng = M.Engine.create({ gravity: { x: 0, y: 1 } }), add = b => Composite.add(eng.world, b); eng.positionIterations = 10; eng.velocityIterations = 8;
    let top = 1, W = api.W, H = api.H, q = 1, slow = 17, fps = 2, time = 0, acc = 0, cur = null, held = null, pull = null, ang = .62, pow = .8, keys = api.ctl === 'keys', armed = false, used = 0, done = false, doneT = 0, calm = 0, shake = 0, over = false, bow = { x: 0, v: 0 }, wait = .5, told = {};
    const things = [], ropes = [], walkers = [], free = [], view = { x: -.2, y: 2.55, w: 12.3, z: 1 };

    // ---- the forest around the clearing ----
    const back = WILDWOOD(K, sc, { rd, ph, limbs: L.b.flatMap(b => b[0] === 'H' || b[0] === 'N' ? [[b[1], b[2]]] : b[0] === 'Q' ? [[b[1] + b[3] / 2 - .12, b[2], b[3] - .24]] : []), ax: AX });
    const bd = back && BACKDROP(K, sc, back); const mood = window.MOOD?.(K, sc, L.sky, ph, L.wind); let painted = 0, over2 = '';
    const debris = SPLINTER(K, sc, ph);

    // ---- things to break ----
    const bits = K.bits ??= PIECES(K);
    const px = (x, y) => ({ x: x * S, y: -y * S }), X = b => b.position.x / S, Y = b => -b.position.y / S;
    const ground = Bodies.rectangle(0, 100, 9000, 200, { isStatic: true, friction: .9 }); ground.m = 'G'; add(ground);
    function thing(m, x, y, w, h, o = {}) {
      const still = !!STILL[m], round = m === 'O' || m === 'N', opt = { density: round ? m === 'O' ? .0030 : .0034 : DEN[m] || .001, friction: wet ? .45 : .75, frictionStatic: wet ? .9 : 1.2, restitution: .05, slop: .03, isStatic: still, angle: o.a || 0, chamfer: still && m !== 'F' ? { radius: Math.min(w, h) * S * (m === 'J' ? .45 : .16) } : undefined }; if (round) { delete opt.chamfer; opt.friction = .6; opt.restitution = .1; } const b = round ? Bodies.circle(x * S, -(y + h / 2) * S, w / 2 * S, opt) : Bodies.rectangle(x * S, -(y + h / 2) * S, w * S, h * S, opt);
      Object.assign(b, { m, w, h, hp: (HP[m] || 1) * (m === 'T' ? Math.max(.7, Math.min(w, h) / .24) : 1) * (o.iron ? 2.6 : 1), iron: o.iron, kind: o.k, brk: o.brk }); b.max = b.hp;
      b.g = m === 'C' ? bits.cage(w, h, o.iron) : m === 'J' ? bits.shroom(w, h, x) : m === 'F' ? bits.branch(w, h, x) : m === 'O' ? bits.ball(w, x) : m === 'N' ? bits.nut(w) : m === 'S' ? bits.rock(w, h, x) : m === 'M' ? bits.mud(w, h, x + y) : o.g || bits.wood(m, w, h, o.brk); K.cast(b.g); sc.add(b.g);
      if (m === 'C') { b.pal = pals[o.k === 't' ? 'tortoise' : 'deer'](); K.cast(b.pal.g); const s = o.k === 't' ? 1.75 : 1.68; b.pal.g.scale.setScalar(s); b.pal.g.position.set(o.k === 't' ? 0 : .02, -h / 2 + .06, 0); b.pal.g.rotation.y = rd() < .5 ? .35 : PI - .35; b.g.add(b.pal.g); }
      things.push(b); add(b); return b;
    }
    const hang = (b, x, y, len, bx = 0) => { const c = M.Constraint.create({ pointA: px(x, y), bodyB: b, pointB: { x: bx * S, y: -b.h / 2 * S }, length: len * S, stiffness: .9, damping: .1 }), g = bits.rope(); add(c); b.rope = c; b.frictionAir = .02; sc.add(g.m); K.cast(g.m); ropes.push({ c, b, x, y, len, g, bx, cut: 0 }); };
    for (const [m, x, y, w, h, k, len, iron, sway] of L.b.map(q => q[0] === 'C' ? [...q.slice(0, 6), 0, q[7]] : q[0] === 'H' ? [...q.slice(0, 7), 0, q[8]] : q)) {
      if (m === 'H') { const b = thing('C', x, y - len - h, w, h, { k }); hang(b, x, y, len); b.sway = sway || 0; }
      else if (m === 'N') hang(thing('N', x, y - len - h, w, h), x, y, len);
      else if (m === 'Q') { const b = thing('T', x, y - len - h, w, h); b.swing = 1; for (const e of [-1, 1]) hang(b, x + e * (w / 2 - .12), y, len, e * (w / 2 - .12)); }
      else thing(m, x, y, w, h, { k, iron });
    }
    const cages = () => things.filter(o => o.m === 'C').length;
    // the screen is often faster or slower than the 60 steps of the physics, so every body is drawn between its last two steps
    let al = 1; const ts = 1; const dying = [], mark = b => { b.qx = b.position.x; b.qy = b.position.y; b.qa = b.angle; }, far = b => b.qx === undefined || Math.abs(b.qx - b.position.x) > 60 || Math.abs(b.qy - b.position.y) > 60, DX = b => (far(b) ? b.position.x : lerp(b.qx, b.position.x, al)) / S, DY = b => -(far(b) ? b.position.y : lerp(b.qy, b.position.y, al)) / S, DA = b => far(b) ? b.angle : lerp(b.qa, b.angle, al), sync = b => { b.g.position.set(DX(b), DY(b), 0); b.g.rotation.z = -DA(b); };
    for (const o of things) if ((o.m === 'T' || o.m === 'B') && Math.max(o.w, o.h) > .9) { const up = o.h > o.w, ll = Math.max(o.w, o.h) * .5 - .05; o.half = [-1, 1].map(e => K.cast(bits.wood(o.m, up ? o.w : ll, up ? ll : o.h, e))); }

    // ---- sounds: wood, rope, leaves and paws ----
    const snd = {
      creak: p => { api.tone(90 + p * 90, .09, { type: 'sawtooth', v: .035, cut: 700, to: 80 + p * 120 }); api.noise(.06, { v: .05, f: 900 + p * 900, type: 'bandpass' }); },
      twang: p => { api.noise(.22, { v: .20 * p + .05, f: 500, to: 3200, type: 'bandpass' }); for (const [f, v] of [[118, .24], [237, .10], [361, .05]]) api.tone(f, .5, { type: 'triangle', v: v * p, to: f * .82 }); },
      crack: k => { if (time - (snd.ck || -1) < .06) return; snd.ck = time; const f = k === 'B' ? 1500 : k === 'M' ? 420 : 820; api.noise(.05, { v: .5, f: f * 3 }); api.noise(.22, { v: .32, f, to: f * .35, type: 'bandpass' }); api.tone(k === 'B' ? 420 : 190, .09, { type: 'triangle', v: .22, to: 90 }); for (let i = 1; i < 5; i++) api.noise(.03, { v: .16, f: f * rand(1.2, 3), at: i * rand(.03, .06), type: 'bandpass' }); },
      thud: v => { api.noise(.12, { v: .10 + v * .02, f: 340 }); api.tone(95, .14, { v: .10 + v * .015, to: 48 }); },
      knock: v => { if (time - (snd.kn || -1) < .05) return; snd.kn = time; api.tone(rand(240, 330), .06, { type: 'triangle', v: Math.min(.16, .03 + v * .012), to: 170 }); },
      boing: () => { api.tone(150, .32, { type: 'sine', v: .22, to: 430 }); api.tone(300, .22, { type: 'triangle', v: .07, to: 760, at: .02 }); },
      pat: () => api.noise(.05, { v: .10, f: 1300 }), snip: () => { api.noise(.04, { v: .3, f: 3000, type: 'highpass' }); api.tone(160, .3, { type: 'triangle', v: .12, to: 70 }); },
      gnaw: () => api.noise(.04, { v: .16, f: rand(2200, 3400), type: 'bandpass' }), wings: () => api.tone(rand(118, 128), .09, { type: 'sawtooth', v: .05, cut: 900 }), air: () => api.noise(.25, { v: .035, f: 700, rise: .1 }),
      free: k => { if (k === 't') { api.tone(300, .25, { v: .10, to: 240, rise: .05 }); } else for (const i of [0, 1, 2]) api.tone(1150 + i * 120, .09, { type: 'triangle', v: .10, at: i * .11, to: 1500 }); [659, 784, 988].forEach((f, i) => api.tone(f, .5, { type: 'sine', v: .07, at: .1 + i * .09 })); },
      p: () => api.noise(.16, { v: .14, f: 1900, type: 'bandpass' }), s: () => { for (const i of [0, 1, 2]) api.tone(2300 - i * 150, .06, { v: .06, at: i * .07, to: 1700 }); }, f: () => { for (const i of [0, 1]) api.tone(520, .09, { type: 'square', v: .05, cut: 1200, at: i * .12, to: 300 }); }, b: () => { for (let i = 0; i < 6; i++) api.tone(1900, .02, { type: 'square', v: .025, at: i * .028 }); }
    };
    let bird = 2, creakT = 0;
    const forestSound = dt => { bird -= dt; if (bird > 0) return; bird = rand(1.5, 5); const k = Math.random(), f = rand(1500, 3000); if (k < .4) for (let i = 0; i < 4; i++) api.tone(f * (1 + (i % 2) * .2), .09, { v: .016, at: i * .13, to: f * 1.25 }); else if (k < .7) for (let i = 0; i < 2; i++) api.tone(f * .5, .35, { v: .02, at: i * .5, to: f * .38, rise: .06 }); else api.noise(1.6, { v: .011, f: 5200, type: 'bandpass', rise: .6 }); };

    // ---- breaking ----
    function drop(o) { const i = things.indexOf(o); if (i >= 0) things.splice(i, 1); Composite.remove(eng.world, o); if (!o.soft) sc.remove(o.g); }
    function kill(o, dx = 0, dy = 0) {
      if (o.dead) return; o.dead = true; const x = X(o), y = Y(o), v = o.velocity, split = o.m !== 'M' && o.m !== 'C' && !o.brk && Math.max(o.w, o.h) > .9; o.soft = !split && !far(o); drop(o); snd.crack(o.m); if (!api.calm) shake = Math.max(shake, o.m === 'C' ? .05 : .07);
      const vx = (v.x + dx) / S * 60 * .35, vy = -(v.y + dy) / S * 60 * .35; if (o.soft) dying.push({ g: o.g, t: 0, x: DX(o), y: DY(o), vx: v.x / S * 60 * .8, vy: -v.y / S * 60 * .8, c: o.m === 'C' });
      for (const r of ropes) if (r.b === o) cutRope(r, true);
      if (o.m === 'C') { debris.burst(x, y, o.w, o.h, o.angle, 26, vx, vy, 'c'); const pal = o.pal; o.g.updateMatrixWorld(true); const s = pal.g.scale.x; o.g.remove(pal.g); pal.g.scale.setScalar(s); pal.g.position.set(x, Math.max(0, y - o.h / 2 + .05), 0); sc.add(pal.g); free.push({ a: pal, k: o.kind, t: 0, x, y: pal.g.position.y, z: 0, vy: 1.1, yaw: pal.g.rotation.y, rz: -o.angle, out: rand(-1, 1) }); snd.free(o.kind); if (cages() === 0 && !done) { done = true; doneT = 0;  } return; }
      debris.burst(x, y, o.w, o.h, o.angle, o.m === 'M' ? 22 : 9 + (Math.max(o.w, o.h) * 5 | 0), vx, vy, o.m);
      const l = Math.max(o.w, o.h); if (o.m !== 'M' && !o.brk && l > .9) for (const e of [-1, 1]) { const up = o.h > o.w, ll = l * .5 - .05, k = e * l * .25 * S, ox = up ? 0 : k, oy = up ? -k : 0, c = Math.cos(o.angle), n = Math.sin(o.angle), b = thing(o.m, 0, 0, up ? o.w : ll, up ? ll : o.h, { brk: e, g: o.half?.[e < 0 ? 0 : 1] }); Body.setPosition(b, { x: o.position.x + ox * c - oy * n, y: o.position.y + ox * n + oy * c }); Body.setAngle(b, o.angle); Body.setVelocity(b, { x: v.x * .6 + dx * .25, y: v.y * .6 + dy * .25 }); Body.setAngularVelocity(b, e * rand(.01, .05)); b.hp *= .55; }
    }
    const hurt = (o, d, dx, dy) => { if (!armed || !(o.hp > 0) || SOLID[o.m] || o.dead) return; o.hp -= d; o.dmT = 1 - o.hp / o.max; if (o.hp <= 0) kill(o, dx, dy); };
    function cutRope(r, quiet) { if (r.cut) return; r.cut = .01; Composite.remove(eng.world, r.c); r.b.frictionAir = .01; if (!quiet) { snd.snip(); debris.puff(r.x, (r.y + Y(r.b)) / 2, 4, '#b59a62'); } }
    M.Events.on(eng, 'collisionStart', ev => {
      for (const p of ev.pairs) {
        const { bodyA: a, bodyB: b, collision: { normal: n } } = p, v = Math.abs((a.velocity.x - b.velocity.x) * n.x + (a.velocity.y - b.velocity.y) * n.y);
        for (const [o, z] of [[a, b], [b, a]]) {
          if (z.ani && z.ani.key === 'b' && z.ani.t < 6 && z.speed > 4.5 && (o.m === 'T' || o.m === 'B' || o.m === 'M' || (o.m === 'C' && !o.iron)) && z.ani.drill > 0) { p.isActive = false; z.ani.drill--; const V = { x: z.velocity.x * .86, y: z.velocity.y * .86 }; kill(o, z.velocity.x, z.velocity.y); z.ani.keep = V; continue; }
          if (o.hp && armed) { const mass = z.isStatic ? 3 : clamp(z.mass, .8, 7); hurt(o, Math.max(0, v - 2.1) * mass * 1.35 * (z.ani ? ANI[z.ani.key].hit * (z.ani.ball ? 1.7 : 1) : 1), z.velocity.x, z.velocity.y); }
          if (o.ani) touch(o, z, v, n, p);
        }
        if (armed && v > 2 && !a.ani && !b.ani) snd.knock(v);
      }
    });
    function touch(b, o, v, n, p) {
      const a = b.ani; if (a.t < .05) return; if (o.m === 'J' && v > 1.5) { const s = (b.position.x - o.position.x) * n.x + (b.position.y - o.position.y) * n.y > 0 ? 1 : -1, nx = n.x * s, ny = n.y * s, V = b.velocity, d = V.x * nx + V.y * ny; if (d < 0) { const x = V.x - 2 * d * nx, y = V.y - 2 * d * ny, l = Math.hypot(x, y) || 1, sp = clamp(l * 1.02, 10.5, 16); a.keep = { x: x / l * sp, y: y / l * sp }; a.sv = 2.6; a.sn = v3(nx, -ny, 0); a.glide = false; o.boing = 1; snd.boing(); } return; } if (!a.hit) { a.hit = true; a.glide = false; a.wing = 0; } a.air = 0; if (v > 1.2) { a.sv = Math.max(a.sv || 0, Math.min(v, 10) * .36); a.sn = v3(n.x, -n.y, 0);  }
      if (v > 1.5 && time - (a.snd || 0) > .12) { a.snd = time; o === ground ? snd.pat() : snd.thud(v); if (v > 4) debris.puff(X(b), Y(b) - a.r * .6, 5, o === ground ? '#8a6a44' : '#a08a66'); }
      if (a.key === 'f' && a.sticks > 0 && !a.on && a.t > a.go + .08 && !o.dead) { const s = b.position.x * n.x + b.position.y * n.y > o.position.x * n.x + o.position.y * n.y ? 1 : -1; a.want = { o, n: { x: n.x * s, y: n.y * s } }; }
      if (a.key === 's' && o.m === 'C' && !a.gnaw && !o.dead) a.gnaw = { o, t: 0, dx: b.position.x - o.position.x, dy: b.position.y - o.position.y };
    }

    // ---- the vine and the animal in it ----
    const vine = VINE(K, sc, AX, AY), queue = [...L.a]; let sel = 0;
    const cache = {}, make = k => { const a = cache[k]?.pop?.() || life[ANI[k].k](); life.dress(a, WEAR.now()); K.cast(a.g); a.g.scale.setScalar(SC[k]); return a; }, SC = { p: 1.0, s: 1.12, f: 1.25, b: 1.55 };
    const shells = (g, k) => g.traverse(o => { const q = o.geometry; if (q?.isInstancedBufferGeometry) { q.full ??= q.instanceCount; q.instanceCount = Math.max(3, Math.round(q.full * k)); } });
    const row = queue.map((k, i) => ({ k, a: make(k), i, x: -6.55 + (i % 2) * .15, used: false, on: false }));
    if (ph) for (const o of things) if (o.pal) shells(o.pal.g, .6);
    row.forEach((r, i) => { r.x = -5.75 + i * (row.length > 4 ? .46 : .52); r.z = .35 + (i % 2) * .35; r.hx = r.x; r.y = 0; shells(r.a.g, ph ? .35 : .5); sc.add(r.a.g); r.a.g.position.set(r.x, r.a.h * SC[r.k], r.z); });
    const left = () => row.filter(r => !r.used), ready = () => !cur && held && !done && !over;
    function hold(r) { if (!r || r.used || cur) return; if (held) { held.on = false; held.back = 0; held.from = held.a.g.position.clone(); shells(held.a.g, ph ? .35 : .5); } held = r; shells(r.a.g, 1); r.on = true; r.t = 0; r.from = r.a.g.position.clone(); snd[r.k](); if (!told[r.k]) { told[r.k] = 1; if (armed) api.toast(T2(...ANI[r.k].n) + '. ' + T2(...ANI[r.k].tip), 3400); } }
    const aim = () => pull ? { a: Math.atan2(-pull.y, -pull.x), p: clamp(Math.hypot(pull.x, pull.y), 0, 1) } : { a: ang, p: keys ? pow : 0 };
    const orient = (g, dx, dy, k, uy, roll = 0) => { const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const x = v3(dx, dy, 0), up = (uy || (dx >= 0 ? v3(-dy, dx, 0) : v3(dy, -dx, 0))).clone().multiplyScalar(Math.cos(roll)).add(v3(0, 0, Math.sin(roll))), z = new T3.Vector3().crossVectors(x, up); g.quaternion.slerp(new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(x, up, z)), k); };
    function launch({ a, p }) {
      if (!ready() || p < .14 || held.t < .25) return false; const r = held, k = ANI[r.k], v = p * VMAX, x = AX + vine.p.x, y = AY + vine.p.y; held = null; r.used = true; used++;
      const b = Bodies.circle(AX * S, -AY * S, k.r * S, { density: k.d, friction: (r.k === 'p' ? .35 : .7) * (wet ? .4 : 1), restitution: r.k === 'p' ? .32 : .12, frictionAir: 0 }); b.ani = { key: r.k, a: r.a, r: k.r, t: 0, go: 0, sticks: 2, drill: 3, rest: 0, row: r, sx: x - AX, sy: y - AY, mode: 'fly', face: Math.cos(a) < 0 ? -1 : 1, oy: 0, cl: 0 }; Body.setVelocity(b, { x: Math.cos(a) * v, y: -Math.sin(a) * v }); add(b); cur = b; vine.let(p); snd.twang(p); snd[r.k](); if (!api.calm) navigator.vibrate?.(18); ang = a; pow = p; return true;
    }
    function skill(pt) {
      const b = cur; if (!b) return; const a = b.ani, sp = b.speed;
      if (a.key === 'p' && !a.ball) { a.ball = true; Body.setDensity(b, ANI.p.d * 2.3); if (!a.hit) Body.setVelocity(b, { x: b.velocity.x * 1.12, y: b.velocity.y * 1.12 + 1 }); Body.setAngularVelocity(b, .25); snd.p(); }
      else if (a.key === 's' && !a.hit) { a.glide = !a.glide; if (a.glide) snd.air(); }
      else if (a.key === 'f' && a.on) { spring(pt); }
      else if (a.key === 'b' && !a.wing && !a.hit) { let dx = b.velocity.x, dy = b.velocity.y; if (pt) { dx = pt.x * S - b.position.x; dy = -pt.y * S - b.position.y; } const d = Math.hypot(dx, dy) || 1; a.wing = 1.15; a.vx = dx / d * 13; a.vy = dy / d * 13; }
    }
    function spring(pt) {
      const b = cur, a = b.ani, s = a.on; let dx = s.n.x, dy = s.n.y - .3; if (pt) { dx = pt.x * S - b.position.x; dy = -pt.y * S - b.position.y; } let d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const t = dx * s.n.x + dy * s.n.y; if (t < .15) { dx += s.n.x * (.15 - t); dy += s.n.y * (.15 - t); } 
      if (!s.o.isStatic && !s.o.dead) { hurt(s.o, 14, -dx * 6, -dy * 6); if (!s.o.dead) Body.setVelocity(s.o, { x: s.o.velocity.x - dx * 3, y: s.o.velocity.y - dy * 3 }); }
      a.on = null; a.go = a.t; a.sticks--; a.hit = false; a.wait = 0; Body.setStatic(b, false); Body.setPosition(b, { x: b.position.x + s.n.x * 3, y: b.position.y + s.n.y * 3 }); Body.setVelocity(b, { x: dx * 14.5, y: dy * 14.5 }); snd.f(); api.tone(170, .18, { type: 'triangle', v: .16, to: 420 });
    }
    function land() { // the animal is safe: it stands up and walks into the forest
      const a = cur.ani, x = X(cur), y = Y(cur) - a.r, gy = a.a.g.position.y; Composite.remove(eng.world, cur); cur = null; wait = .35; calm = 0; walkers.push({ a: a.a, k: a.key, x, y: Math.max(0, y), z: 0, t: 0, yaw: a.face < 0 ? PI : 0, oy: gy - Math.max(0, y) - a.a.h * SC[a.key], yaw0: a.face, dir: x > 5 ? 1 : x < -2 ? -1 : rand(-1, 1) > 0 ? 1 : -1, vy: 0 });
    }

    function step() {
      const b = cur, a = b?.ani;
      if (a) {
        if (a.keep) { Body.setVelocity(b, a.keep); a.keep = null; }
        if (a.want) { const s = a.want; a.want = null; if (!s.o.dead) { a.on = s; a.wait = 0; Body.setVelocity(b, { x: 0, y: 0 }); a.off = { x: b.position.x - s.o.position.x, y: b.position.y - s.o.position.y, a: s.o.angle }; Body.setStatic(b, true); b.collisionFilter.mask = 0; snd.pat(); } }
        if (a.on) { const s = a.on; if (s.o.dead) { a.on = null; Body.setStatic(b, false); b.collisionFilter.mask = 0xffffffff; a.go = a.t; } else { const c = Math.cos(s.o.angle - a.off.a), n = Math.sin(s.o.angle - a.off.a); Body.setPosition(b, { x: s.o.position.x + a.off.x * c - a.off.y * n, y: s.o.position.y + a.off.x * n + a.off.y * c }); } } else if (a.key === 'f') b.collisionFilter.mask = 0xffffffff;
        if (a.glide) { const v = b.velocity, sp = Math.max(7.6, Math.min(12, b.speed)); const vx = lerp(v.x, Math.sign(v.x || 1) * sp, .05); Body.setVelocity(b, { x: vx, y: (v.y > .9 ? lerp(v.y, .9, .10) : v.y) - G * (v.y > .5 ? .86 : .35) }); }
        if (a.wing > 0) { a.wing -= DT; Body.setVelocity(b, { x: lerp(b.velocity.x, a.vx, .25), y: lerp(b.velocity.y, a.vy, .25) - G }); if (Math.random() < .35) snd.wings(); }
        if (a.gnaw) { const g = a.gnaw; if (g.o.dead) a.gnaw = null; else { g.t += DT; Body.setPosition(b, { x: g.o.position.x + g.dx, y: g.o.position.y + g.dy }); Body.setVelocity(b, g.o.velocity); if (Math.random() < .2) snd.gnaw(); if (g.t > (g.o.iron ? 1.6 : .75)) { a.gnaw = null; kill(g.o, 0, 0); } } }
        if (a.key === 's') for (const r of ropes) if (!r.cut) { const x1 = r.x, y1 = r.y, x2 = X(r.b) + r.bx * Math.cos(r.b.angle), y2 = Y(r.b) + r.b.h / 2 - r.bx * Math.sin(r.b.angle), x = X(b), y = Y(b), l = (x2 - x1) ** 2 + (y2 - y1) ** 2, t = clamp(((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / l, 0, 1); if (Math.hypot(x - x1 - (x2 - x1) * t, y - y1 - (y2 - y1) * t) < .36) cutRope(r); }
      }
      if (a && L.wind && !a.hit && !a.on && !a.gnaw) Body.setVelocity(b, { x: b.velocity.x + L.wind, y: b.velocity.y });
      if (armed) for (const r of ropes) { const o = r.b; if (!o.sway || r.cut) continue; const d = o.position.x / S - r.x; if (Math.abs(d) < .06) { const w = o.velocity.x || (level % 2 ? 1 : -1); Body.setVelocity(o, { x: Math.sign(w) * o.sway, y: o.velocity.y }); } }
      for (const o of things) mark(o); if (cur) mark(cur); M.Engine.update(eng, 1000 / 60);
      for (const o of [...things]) if (!o.isStatic && (Math.abs(o.position.x) > 1400 || o.position.y > 60)) kill(o);
      if (cur) { const b = cur, a = b.ani; a.t += DT; const slowly = b.speed < .8 || (a.hit && b.speed < 2 && Math.abs(b.velocity.y) < .5); a.rest = a.on || a.gnaw ? 0 : a.hit && slowly ? a.rest + DT : Math.max(0, a.rest - DT); if (a.on) a.wait += DT; if (a.hit && a.key !== 'p') Body.setAngularVelocity(b, b.angularVelocity * .8); if (a.rest > .55 || a.t > 11 || (a.on && a.wait > 4.5) || Math.abs(X(b)) > 9.5) land(); }
    }
    for (let i = 0; i < 150; i++) step();
    for (const o of things) if (!o.isStatic) { Body.setVelocity(o, { x: 0, y: 0 }); Body.setAngularVelocity(o, 0); } armed = true;
    hold(row[0]);
    if (L.news) { told[row[0].k] = 1; setTimeout(() => !over && api.toast(T2(...WILDLV.WORD[L.news]), 4200), 900); }
    const hint = fails > 1 && L.hint && used === 0 ? L.hint : null; if (hint) { const r = row.find(r => r.k === hint.k); if (r && r !== held) hold(r); }

    // ---- drawing ----
    const faces = {}; let faceN = 0;
    function portraits() { // a small picture of each animal for the buttons
      const s2 = new T3.Scene(), c2 = new T3.PerspectiveCamera(24, 1, .1, 30), n = 160, z = new T3.Vector2(); s2.background = new T3.Color(.30, .40, .16); Rn.getSize(z); const e = U.eye.value.clone(); U.shOn.value = 0; fin.size(n, n, 0); Rn.setSize(n, n, false);
      for (const k of new Set(L.a)) { const r = row.find(o => o.k === k), g = r.a.g, p = g.position.clone(), qn = g.quaternion.clone(), s = g.scale.x; for (let i = 0; i < 40; i++) r.a.step(.04, i * .04, { mode: 'stand' }); g.position.set(0, r.a.h, 0); g.quaternion.identity(); g.scale.setScalar(1); s2.add(g); const [tx, ty, d] = { p: [.20, .20, 1.5], s: [.12, .22, 1.35], f: [.03, .12, .95], b: [.08, .12, 1.05] }[k]; c2.position.set(tx + d * .62, ty + .35, d * .85); c2.lookAt(tx, ty, 0); c2.updateMatrixWorld(); U.eye.value.copy(c2.position); s2.updateMatrixWorld(true); fin.render(s2, c2); const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(gl, 0, 0, n, n); faces[k] = c; sc.add(g); g.position.copy(p); g.quaternion.copy(qn); g.scale.setScalar(s); }
      U.eye.value.copy(e); 
    }
    const chip = () => { const s = clamp(H * .125, 46, 66), l = []; row.forEach((r, i) => { if (!r.used) l.push(r); }); return l.map((r, i) => ({ r, x: 14 + s / 2 + i * (s + 9), y: H - s / 2 - 10, s })); };
    const toWorld = p => { const v = new T3.Vector3(p.x / W * 2 - 1, 1 - p.y / H * 2, .5).unproject(cam).sub(cam.position), t = -cam.position.z / v.z; return { x: cam.position.x + v.x * t, y: cam.position.y + v.y * t }; };
    const toScreen = (x, y) => { const v = new T3.Vector3(x, y, 0).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    let drag = null, start = null, lastC = 0;
    const camSet = () => { const d = view.w / view.z / 2 / Math.tan(cam.fov * PI / 360) / cam.aspect, sx = shake * .5 * Math.sin(time * 37), sy = shake * .5 * Math.sin(time * 46 + 1); cam.position.set(view.x + sx, view.y + sy + .25, d); cam.lookAt(view.x + sx, view.y + sy, 0); cam.updateMatrixWorld(); U.eye.value.copy(cam.position); J.U.eye.value.copy(cam.position); };
    const frame = () => { sc.updateMatrixWorld(); sh.draw(sc, 0, 2.2, 8.4, 5.4); if (bd) { if (!painted) { painted = 1; const d = view.w / 2 / Math.tan(cam.fov * PI / 360) / cam.aspect; bd.paint(Rn, { x: -.2, y: view.y0 + .25, d, hw: view.w / 2, hh: view.hy }, Rn.domElement.width, Rn.domElement.height); } bd.aim(cam); } fin.render(sc, cam); };
    // before the first throw: make everything that appears later ready now (broken halves, dust, chips), then find the sharpest picture this device draws in time
    const warm = () => { const T = [], hid = []; api.noise(.02, { v: .0002 }); sc.traverse(o => { if (!o.visible) { hid.push(o); o.visible = true; } }); for (const o of things) for (const g of o.half || []) { sc.add(g); g.position.set(0, 1, 0); T.push(g); } debris.burst(0, 1, .4, .4, 0, 3, 0, 0, 'T'); debris.burst(0, 1, .4, .4, 0, 3, 0, 0, 'M'); debris.burst(0, 1, .4, .4, 0, 3, 0, 0, 'B'); debris.step(.02); frame(); for (const o of hid) o.visible = false; for (const g of T) sc.remove(g); debris.step(9); debris.step(9); if (!ph || BG.noq) return; const x = Rn.getContext(), px = new Uint8Array(4), go = () => { const t = performance.now(); frame(); x.readPixels(0, 0, 1, 1, x.RGBA, x.UNSIGNED_BYTE, px); return performance.now() - t; }; go(); const t = Math.min(go(), go()); if (t > 13) { q = top = clamp(Math.sqrt(12 / t), .6, 1); me.resize(W, H); frame(); } };
    const me = {
      resize(w, h) { W = w; H = h; const d = Math.min(devicePixelRatio || 1, ph ? 1.7 : 1.5) * q; Rn.setPixelRatio(1); Rn.setSize(Math.round(W * d), Math.round(H * d), false); gl.style.width = '100%'; gl.style.height = '100%'; fin.size(Math.round(W * d), Math.round(H * d), ph ? 0 : 4); cam.aspect = W / H; view.w = Math.max(12.3, 6.8 * cam.aspect); view.hy = view.w / cam.aspect / 2; view.y0 = view.hy - Math.max(1.05, view.hy * .27); view.y = view.y0; cam.updateProjectionMatrix(); painted = 0; over2 = ''; camSet(); },
      ctl(m) { drag = pull = null; keys = m === 'keys'; },
      down(p) {
        if (over) return; for (const c of chip()) if (Math.hypot(p.x - c.x, p.y - c.y) < c.s * .62) { if (!cur) { hold(c.r); } return; }
        if (cur) { skill(toWorld(p)); return; } if (ready() && drag === null) { drag = p.id; start = p; pull = { x: 0, y: 0 }; keys = false; }
      },
      move(p) { if (p.id !== drag) return; const k = Math.min(130, H * .34), dx = (p.x - start.x) / k, dy = -(p.y - start.y) / k, d = Math.hypot(dx, dy), m = d > 1 ? 1 / d : 1; pull = { x: dx * m, y: dy * m }; if (Math.abs(d - lastC) > .09) { lastC = d; snd.creak(Math.min(1, d)); } },
      up(p, cancel) { if (p.id !== drag) return; drag = null; const a = aim(); if (cancel || !launch(a)) vine.rest(); pull = null; },
      key(k, d) { if (!d) return; if (/^Digit[1-5]$/.test(k)) { const c = chip()[+k[5] - 1]; if (c && !cur) hold(c.r); return; } if (k === 'Space' || k === 'Enter') { if (cur) skill(cur.ani.on ? null : null); else launch({ a: ang, p: pow }); return; } if (/Arrow/.test(k)) { keys = true; if (cur?.ani.on) { const w = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; skill({ x: X(cur) + w[0], y: Y(cur) + w[1] + .2 }); return; } if (k === 'ArrowUp') ang = Math.min(1.45, ang + .035); if (k === 'ArrowDown') ang = Math.max(-.5, ang - .035); if (k === 'ArrowRight') pow = Math.min(1, pow + .035); if (k === 'ArrowLeft') pow = Math.max(.2, pow - .035); } },
      update(dt) {
        slow = lerp(slow, dt * 1000, .05); fps -= dt; if (fps < 0) { fps = cur ? .3 : 1.6; const o = q; if (cur || dying.length) return me.tick(dt); if (slow > 22 && q > .55) { q = Math.max(.55, q - .1); top = q; } else if (slow < 17.5 && q < top - .05) q = Math.min(top, q + .06); if (o !== q) me.resize(W, H); }
        me.tick(dt);
      },
      tick(dt) {
        acc = Math.min(acc + dt * ts, .08); while (acc >= DT) { step(); acc -= DT; } al = clamp(acc / DT, 0, 1); wait -= dt; forestSound(dt); me.move3(dt);
        if (!held && !cur && !done && wait < 0) { const n = left().find(r => !r.used); if (n) hold(n); }
        if (done) { doneT += dt; if (doneT > 2.6 && !over) { over = true; const n = used <= L.par ? 3 : used <= L.par + 1 ? 2 : 1; api.end({ win: true, title: T2('All free!', 'Semua bebas!'), stars: n, wait: 200, text: n < 3 ? T2(`Use ${L.par} animal${L.par > 1 ? 's' : ''} for three stars.`, `Guna ${L.par} haiwan untuk tiga bintang.`) : T2('Perfect springing.', 'Lontaran yang sempurna.') }); } }
        else if (!cur && !left().length && !over) { calm += dt; if (calm > (things.some(o => !o.isStatic && o.speed > .6) ? 6 : 1.7) && WEAR.shield()) { calm = 0; const r = [...row].reverse().find(r => r.used), i = walkers.findIndex(w => w.a === r.a); if (i >= 0) walkers.splice(i, 1); sc.add(r.a.g); r.a.g.visible = true; r.a.g.scale.setScalar(SC[r.k]); r.a.g.position.set(r.hx, r.a.h * SC[r.k], r.z); r.used = r.on = false; r.from = undefined; r.back = undefined; wait = .3; } else if (calm > (things.some(o => !o.isStatic && o.speed > .6) ? 6 : 1.7)) { over = true; const n = cages(); api.end({ win: false, title: T2('Not yet', 'Belum lagi'), text: T2(`${n} cage${n > 1 ? 's are' : ' is'} still closed. Your animals are fine and ready to try again.`, `${n} sangkar masih tertutup. Haiwan anda selamat dan sedia cuba lagi.`) }); } }
        api.hud([[T2('Level', 'Tahap'), level + 1], [T2('Cages', 'Sangkar'), cages()], [T2('Animals', 'Haiwan'), left().length]]);
      },
      idle(dt) { me.move3(dt); },
      move3(dt) {
        time += dt; U.T.value = J.U.T.value = time; shake *= Math.exp(-dt * 7); if (shake < .001) shake = 0;
        const A = aim(), hp = held ? held.k : null; vine.step(dt, held && held.t >= .25 && (pull || keys) ? { x: -Math.cos(A.a) * A.p * 1.25, y: -Math.sin(A.a) * A.p * 1.25 } : null, !!held);
        for (const o of things) { sync(o); if (o.dmT && o.g.dmg) { o.dmV = lerp(o.dmV || 0, o.dmT, 1 - Math.exp(-dt * 11)); o.g.dmg(o.dmV); } if (o.pal) { const f = clamp(1 - Math.hypot(o.velocity.x, o.velocity.y), 0, 1); o.pal.step(dt, time, { fear: cur ? .7 : .25 * f }); } }
        for (const r of ropes) { if (r.cut) r.cut += dt; const bx = DX(r.b), by = DY(r.b), a = DA(r.b); r.g.set(r.x, r.y, bx + Math.sin(a) * r.b.h / 2 + Math.cos(a) * r.bx, by + Math.cos(a) * r.b.h / 2 - Math.sin(a) * r.bx, r.cut, r.len); }
        // waiting, climbing into the vine, held
        for (const r of row) if (!r.used) {
          const g = r.a.g; r.t = (r.t || 0) + dt;
          if (r.on) { const k = clamp(r.t / .32, 0, 1), e = k * k * (3 - 2 * k), dx = Math.cos(A.p > .05 ? A.a : .5), dy = Math.sin(A.p > .05 ? A.a : .5), x = AX + vine.p.x + dx * .20, y = AY + vine.p.y + dy * .20; g.position.set(lerp(r.from.x, x, e), lerp(r.from.y, y, e) + Math.sin(k * PI) * .9, lerp(r.from.z, .06, e)); orient(g, dx, dy, 1 - Math.exp(-dt * 14)); r.a.step(dt, time, { mode: r.k === 'f' ? 'sit' : r.k === 'b' ? 'stand' : 'fly' }); }
          else { const hy = r.a.h * SC[r.k]; let y = hy; if (r.back !== undefined && r.from) { r.back += dt; const k = clamp(r.back / .4, 0, 1); g.position.set(lerp(r.from.x, r.hx, k), lerp(r.from.y, hy, k) + Math.sin(k * PI) * .7, lerp(r.from.z, r.z, k)); } else g.position.set(r.hx, hy, r.z); g.quaternion.slerp(new T3.Quaternion().setFromEuler(new T3.Euler(0, .12 + Math.sin(time * .3 + r.i) * .12, 0)), 1 - Math.exp(-dt * 8)); r.a.step(dt, time + r.i * 3, { mode: r.k === 'p' && Math.sin(time * .35 + r.i * 2) > .5 ? 'sit' : 'stand' }); }
        }
        if (cur) {
          const b = cur, a = b.ani, g = a.a.g, k = Math.max(0, 1 - a.t / .12), x = DX(b) + a.sx * k, y = DY(b) + a.sy * k; let m = 'fly', vx = b.velocity.x, vy = -b.velocity.y; g.position.set(x, y, 0);
          if (!a.hit && !a.tuck && a.key === 'p' && a.t > .1) { const n = 10, to = { x: b.position.x + vx * n, y: b.position.y - vy * n + G * n * n / 2 }; if (M.Query.ray(things, b.position, to, a.r * S * 1.7).length || to.y > -a.r * S * 1.3) a.tuck = true; }
          if (a.key === 'p') { const ball = a.ball || a.hit || a.tuck; m = ball ? 'ball' : 'fly'; if (ball) { if (!a.q0) { a.q0 = g.quaternion.clone(); a.a0 = DA(b); } g.quaternion.setFromAxisAngle(v3(0, 0, 1), a.a0 - DA(b)).multiply(a.q0); } else orient(g, vx, vy, .5); }
          else if (a.on) { m = a.key === 'f' ? 'cling' : 'stand'; const n = v3(a.on.n.x, -a.on.n.y, 0); let t = v3(n.y, -n.x, 0); if (Math.abs(n.x) > .6 ? t.y < 0 : t.x < 0) t.negate(); orient(g, t.x, t.y, 1 - Math.exp(-dt * 13), n); a.cl = lerp(a.cl, 1, 1 - Math.exp(-dt * 16)); a.oy *= Math.exp(-dt * 12); g.position.y += a.oy; g.position.addScaledVector(n, (-a.r - .05) * a.cl); }
          else if (a.gnaw) { m = 'stand'; orient(g, a.gnaw.dx > 0 ? -1 : 1, .1, 1 - Math.exp(-dt * 8)); g.position.y += a.oy; }
          else if (a.hit) { m = 'stand'; a.turn = vx * a.face < -2 ? (a.turn || 0) + dt : 0; if (a.turn > .3) a.face = -a.face; orient(g, a.face, clamp(vy * .07 * a.face * Math.sign(vx || 1), -.45, .45), 1 - Math.exp(-dt * 7)); a.oy = lerp(a.oy, a.a.h * SC[a.key] - a.r, 1 - Math.exp(-dt * 8)); g.position.y += a.oy; }
          else { m = a.glide ? 'glide' : a.wing > 0 ? 'wings' : 'fly'; orient(g, vx, a.glide ? vy * .5 : vy, 1 - Math.exp(-dt * (a.t < .1 ? 60 : 16)), null, a.glide ? .85 : a.wing > 0 ? .6 : .25); }
          // soft bodies: a short squeeze along the blow that swings back
          { const s = SC[a.key]; if (a.sv || Math.abs(a.sq || 0) > .001) { for (let i = 0; i < 3; i++) { const h = dt * ts / 3; a.sv = (a.sv || 0) + (-300 * (a.sq || 0) - 19 * (a.sv || 0)) * h; a.sq = (a.sq || 0) + a.sv * h; } if (Math.abs(a.sv) + Math.abs(a.sq) < .002) a.sv = a.sq = 0; const n = (a.sn || v3(0, 1, 0)).clone().applyQuaternion(g.quaternion.clone().invert()), f = q => s * (1 + a.sq * (.5 - 1.5 * q * q)); g.scale.set(f(n.x), f(n.y), f(n.z)); } else g.scale.setScalar(s); }
          a.a.step(dt * ts, time, { mode: m, walk: a.hit && !a.on ? clamp((b.speed - .7) * .8, 0, 1) : 0 }); if (a.ball || (a.key === 'p' && a.hit)) a.a.g.updateMatrixWorld();
        }
        for (const w of walkers) { w.t += dt; const g = w.a.g, hy = w.a.h * SC[w.k], hop = w.k === 'f', up = w.t > .5; w.vy -= 9 * dt; w.y = Math.max(0, w.y + w.vy * dt); if (w.y === 0) w.vy = 0; const go = up && w.y === 0; let sp = 0; if (w.t > .7) { sp = hop ? 0 : 1.25; if (hop && w.y === 0 && Math.sin(w.t * 4) > .2) w.vy = 2.6; if (hop && w.y > 0) sp = 1.9; const tx = w.dir * .55; w.x += tx * sp * dt; w.z -= .85 * sp * dt; w.yaw = lerp(w.yaw, w.dir > 0 ? 1.0 : PI - 1.0, dt * 4); } w.oy *= Math.exp(-dt * 7); g.scale.setScalar(lerp(g.scale.x, SC[w.k], 1 - Math.exp(-dt * 10))); g.position.set(w.x, w.y + hy + w.oy, w.z); g.quaternion.slerp(new T3.Quaternion().setFromEuler(new T3.Euler(0, w.yaw, 0)), 1 - Math.exp(-dt * 8)); w.a.step(dt, time, { mode: hop && w.y > .02 ? 'fly' : 'stand', walk: go && !hop ? 1 : 0 }); if (w.z < -7) { sc.remove(g); w.gone = 1; } }
        for (let i = walkers.length; i--;) if (walkers[i].gone) walkers.splice(i, 1);
        for (const f of free) { f.t += dt; const g = f.a.g, d = f.k === 'd'; f.vy -= 9.5 * dt; f.y = Math.max(0, f.y + f.vy * dt); let sp = 0; if (f.y === 0) { f.vy = 0; if (d && f.t > .7) f.vy = f.t < 1.4 ? 1.8 : 2.3; } if (f.t > .8) { sp = d ? 2.5 : .55; f.yaw = lerp(f.yaw, f.out > 0 ? 1.05 : PI - 1.05, 1 - Math.exp(-dt * 3.5)); f.x += Math.cos(f.yaw) * sp * dt; f.z -= Math.sin(f.yaw) * sp * dt; } g.position.set(f.x, f.y, f.z); f.rz *= Math.exp(-dt * 6); f.pt = lerp(f.pt || 0, d ? clamp(f.vy * .08, -.2, .2) : 0, 1 - Math.exp(-dt * 10)); g.rotation.set(0, f.yaw, f.pt + f.rz); f.a.step(dt, time, { walk: f.t > .8 ? 1 : 0, fear: 0 }); if (f.z < -12) { sc.remove(g); f.gone = 1; } }
        for (let i = free.length; i--;) if (free[i].gone) free.splice(i, 1);
        for (const o of dying) { o.t += dt * ts; const e = clamp(o.t / (o.c ? .30 : .20), 0, 1), k = e * e * (3 - 2 * e); o.x += o.vx * dt * ts; o.y += o.vy * dt * ts; o.g.position.set(o.x, o.y - (o.c ? .34 * k : 0), 0); o.c ? o.g.scale.set(1 + .18 * k, 1 - .92 * k, 1 + .12 * k) : o.g.scale.setScalar(1 - .75 * k); if (e >= 1) { sc.remove(o.g); o.end = 1; } } for (let i = dying.length; i--;) if (dying[i].end) dying.splice(i, 1);
        debris.step(dt * ts); sc.userData.step?.(dt, time); mood?.step(dt, time); for (const o of things) if (o.m === 'J') { o.bz = Math.max(0, (o.bz || 0) - dt * 2.2); if (o.boing) { o.boing = 0; o.bz = 1; } o.g.scale.set(1 + .16 * o.bz * Math.sin(o.bz * 16), 1 - .3 * o.bz * Math.sin(o.bz * 16), 1); }
        // the view leans gently toward the action
        let tx = -.2, tz = 1, ty = view.y0; if (cur) { tx = clamp(X(cur) * .12 - .2, -.7, .7); tz = cur.ani.hit ? 1.12 : 1; ty = view.y0 + clamp(Y(cur) - view.y0 - view.hy * .72, 0, 4); } if (done && free.length) { const f = free[free.length - 1]; tz = 1.35; tx = clamp(f.x * .55, -1.8, 1.8); ty = view.hy / 1.35 - .8; } const k = 1 - Math.exp(-dt * 2.6); view.x = lerp(view.x, tx, k); view.y = lerp(view.y, ty, k); view.z = lerp(view.z, tz, k * .7); camSet();
      },
      draw(c) {
        if (!faceN) { faceN = 1; portraits(); me.resize(W, H); warm(); }
        frame(); if (over) { if (over2 !== 'o') c.clearRect(0, 0, W, H); over2 = 'o'; return; }
        // the flat layer on top is only drawn again when something on it changes
        const tip = hint && !used && ready() && held.k === hint.k, live = tip || (ready() && (pull || keys)) || cur?.ani.on || WEAR.now(), key = live ? '' : [W, H, !!cur, ...chip().map(o => o.r.i + (o.r.on ? '*' : ''))].join(); if (key && key === over2) return; over2 = key; c.clearRect(0, 0, W, H);
        const A = aim(); if (ready() && (pull || keys) && A.p > .14) { let x = AX * S, y = -AY * S, vx = Math.cos(A.a) * A.p * VMAX, vy = -Math.sin(A.a) * A.p * VMAX; for (let i = 0; i < L.dots * (1 + .25 * WEAR.boost()); i++) { vy += G; vx += L.wind; x += vx; y += vy; if (y > -4) break; if (i % 3 === 2) { const [a, b] = toScreen(x / S, -y / S), r = 5 - i * .06; c.globalAlpha = 1 - i / 60; BG.circle(c, a, b, r + 1.5, 'rgba(20,30,10,.35)'); BG.circle(c, a, b, r, '#fff6d2'); } } c.globalAlpha = 1; }
        if (tip) { let x = AX * S, y = -AY * S, vx = Math.cos(hint.a) * hint.p * VMAX, vy = -Math.sin(hint.a) * hint.p * VMAX, n = 0; c.globalAlpha = .55 + .25 * Math.sin(time * 4); for (let i = 0; i < 22; i++) { vy += G; vx += L.wind; x += vx; y += vy; if (i % 2) { const [a, b] = toScreen(x / S, -y / S); BG.circle(c, a, b, 4.5, '#ffb62e'); if (i === 13) n = [a, b]; } } c.globalAlpha = 1; c.font = '900 15px Nunito,system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(20,30,10,.8)'; c.strokeText(T2('Try this way', 'Cuba arah ini'), n[0], n[1] - 16); c.fillStyle = '#ffd98a'; c.fillText(T2('Try this way', 'Cuba arah ini'), n[0], n[1] - 16); }
        if (WEAR.now() && !over) { const g = cur ? cur.ani.a.g : held?.a.g, k = cur ? cur.ani.key : held?.k; if (g) { const f = v3(1, 0, 0).applyQuaternion(g.quaternion), u = v3(0, 1, 0).applyQuaternion(g.quaternion), r = ANI[k].r, [x, y] = toScreen(g.position.x + f.x * r * .85 + u.x * r * 1.0, g.position.y + f.y * r * .85 + u.y * r * 1.0), [x2] = toScreen(g.position.x + f.x * r * .85 + u.x * r * 1.0 + r, 0), fl = f.x < 0; WEAR.on(c, x, y, Math.max(9, (x2 - x) * .8), { solid: !!(cur ? cur.ani.a : held.a).worn?.L.length, ang: Math.atan2(-f.y, Math.abs(f.x)) * (fl ? -1 : 1), flip: fl, vx: cur ? cur.velocity.x * 20 : 0, lw: 1.1, cape: 'side', cx: -1, cy: 5, ck: .72, fast: cur ? 1 : .3 }); } }
        if (cur?.ani.on) { const [a, b] = toScreen(X(cur), Y(cur)); c.strokeStyle = '#fff6d2'; c.lineWidth = 2.5; c.globalAlpha = .5 + .4 * Math.sin(time * 6); c.beginPath(); c.arc(a, b, 30 + 3 * Math.sin(time * 6), 0, 7); c.stroke(); c.globalAlpha = 1; }
        for (const { r, x, y, s } of chip()) { const on = r.on; c.save(); BG.circle(c, x, y, s / 2 + (on ? 4 : 2), on ? '#ffe9a8' : 'rgba(12,22,8,.7)'); c.beginPath(); c.arc(x, y, s / 2, 0, 7); c.clip(); if (faces[r.k]) c.drawImage(faces[r.k], x - s / 2, y - s / 2, s, s); if (cur) { c.fillStyle = 'rgba(8,14,6,.45)'; c.fillRect(x - s, y - s, s * 2, s * 2); } c.restore(); }
      },
      destroy() { bd?.free(); fin.free(); sh.free(); const keep = new Set(K.keep || []); sc.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.material && !o.material.keep) o.material.dispose?.(); o.skeleton?.dispose?.(); if (o.geometry && !o.geometry.keep) o.geometry.dispose(); }); M.Engine.clear(eng); },
      dbg: { things, ropes, row, launch, skill, step, cages, aim, hold, free, walkers, view, cam, U, get cur() { return cur; }, get dying() { return dying; }, get ts() { return ts; }, get held() { return held; }, get used() { return used; }, get done() { return done; }, get over() { return over; }, set pull(v) { pull = v; }, X, Y, tris() { let n = 0; sc.traverse(o => { if (o.geometry && o.visible) n += (o.geometry.index?.count || o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : o.geometry.instanceCount < 1e3 ? o.geometry.instanceCount : 1); }); return Math.round(n / 1000) + 'k'; } }
    };
    me.resize(W, H); me.move3(.001); return me;
  }
});
}
