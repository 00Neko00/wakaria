// Kampung Paws, helper levels: the rules only, without pictures, so that every level can also be played through by a program.
// Neighbour cats come to the house. Each shows what it wants. Give the right thing before it loses patience.
const PAWRULES = (() => {
  const { clamp, lerp, rng } = BG;
  // tap: use it once, d: how long the cat is busy with it. rub: move the hand, 1 is about one and a half seconds of rubbing
  const T = { hand: { rub: .85 }, fish: { tap: 1, d: 1.9 }, dry: { tap: 1, d: 1.7 }, water: { tap: 1, d: 1.5 }, brush: { rub: 1 }, ball: { tap: 1, d: 2.2 }, soap: { rub: .9 }, rinse: { rub: .7 }, towel: { rub: .8 }, wand: { rub: 1.1 }, bajuP: { tap: 1, d: 1.1 }, bajuR: { tap: 1, d: 1.1 }, bajuG: { tap: 1, d: 1.1 }, ear: { tap: 3, d: .5 }, grill: { tap: 1, d: 2.0 } };
  const COOK = 3.6, BURN = 6.5, ROLL = ['hand', 'fish', 'dry', 'water', 'brush', 'ball', 'soap', 'rinse', 'towel', 'wand', 'ear', 'bajuP', 'bajuR', 'bajuG'];
  // what is new, and the level (from 0, on Easy) where it first comes. Normal and Hard meet the same things sooner
  const NEW = { fish: 0, hand: 1, water: 3, dry: 6, two: 9, brush: 12, ball: 17, fourth: 22, shy: 28, bath: 36, kit: 45, wand: 55, grill: 70, sleepy: 90, baju: 115, twins: 145, ear: 180, clock: 215, thief: 255, vip: 300, hide: 350, fifth: 410, muddy: 470, calm: 530, dark: 600, wind: 690, feast: 790 };
  const SPEED = [1, 1.6, 2.6], PLACE = ['house', 'mat', 'lane', 'yardrain'], SKY = ['day', 'gold', 'rain', 'night'];
  const CH = [['house', 'day'], ['mat', 'day'], ['lane', 'gold'], ['yardrain', 'rain'], ['house', 'gold'], ['lane', 'day'], ['mat', 'night'], ['yardrain', 'day'], ['house', 'rain'], ['lane', 'night'], ['mat', 'gold'], ['yardrain', 'gold'], ['house', 'night'], ['lane', 'rain'], ['mat', 'rain'], ['yardrain', 'night'], ['house', 'day'], ['lane', 'gold'], ['mat', 'night'], ['yardrain', 'gold']];
  const COATS = ['oren', 'belang', 'tompok', 'telon', 'putih', 'krim', 'kelabu', 'snowy'];

  // ---- a level from its number ----
  const level = (di, num) => {
    const r = rng(num * 6271 + di * 90001 + 77), R = (a, b) => a + (b - a) * r(), I = (a, b) => Math.floor(R(a, b + 1)), pick = a => a[Math.floor(r() * a.length)], f = SPEED[di], has = k => num * f >= NEW[k], news = Object.keys(NEW).filter(k => Math.ceil(NEW[k] / f) === num), nw = news[0];
    const p = num / 999, wave = ((num % 10) / 9 - .5) * .12, last = num % 50 === 49, h = clamp([.02, .24, .48][di] + p * [.50, .56, .52][di] + (num < 5 ? -.1 : wave) + (last ? .06 : 0), 0, 1), [place, sky] = CH[Math.floor(num / 50) % 20];
    // the things on the tray in this level: never more than eight buttons
    const pool = ['fish', 'hand', 'water', 'dry', 'brush', 'ball', 'wand', 'grill', 'ear'].filter(has); if (has('bath')) pool.push('bath'); if (has('baju')) pool.push('baju');
    const cost = { bath: 3, baju: 3, grill: 0 }, use = [], n0 = clamp(Math.round(lerp(3, 7.4, h) + R(-.4, .8)), 1, pool.length); let room = 8; const take = k => { if (use.includes(k) || (cost[k] ?? 1) > room) return; use.push(k); room -= cost[k] ?? 1; };
    const nk = nw && pool.includes(nw) ? nw : nw === 'muddy' ? 'bath' : null; if (has('shy')) take('hand'); if (nk) take(nk); const shuf = pool.slice().sort(() => r() - .5); if (num < 12) pool.forEach(take); else for (const k of shuf) if (use.length < n0) take(k); if (use.length < 2) pool.forEach(take);
    const spots = num * f < NEW.two ? 2 : has('fifth') && (nw === 'fifth' || r() < .3 + h * .5) ? 5 : has('fourth') && (nw === 'fourth' || r() < .35 + h * .5) ? 4 : 3;
    const N = num === 0 ? 3 : Math.round(clamp(lerp(5, 18, h) + R(-1, 1) + (last ? 2 : 0), 3, 22)), steps = k => k === 'bath' ? ['soap', 'rinse', 'towel'] : k === 'baju' ? [pick(['bajuP', 'bajuR', 'bajuG'])] : [k];
    const traits = ['shy', 'sleepy', 'hide', 'vip'].filter(has), cats = []; let t = 0, k0 = ''; const gap = lerp(5.2, 2.3, h) * (spots > 3 ? .86 : 1);
    for (let i = 0; i < N; i++) {
      let L = []; const n = num * f < NEW.two ? 1 : clamp(1 + (r() < .20 + h * .75 ? 1 : 0) + (r() < h * .7 - .15 ? 1 : 0), 1, 3); while (L.length < n) { let k = L.length === 0 && i === 0 && nk ? nk : pick(use); if (use.length > 1 && k === k0) k = pick(use); k0 = k; L.push(...steps(k)); if (k === 'bath') break; } if (nw === 'fish') L = [i === 0 ? 'fish' : pick(['fish', 'fish'])];
      const c = { t, coat: pick(COATS), kit: has('kit') && (nw === 'kit' && i === 0 || r() < .25) ? 1 : 0, L, tr: '', baju: r() < .16 ? 1 : 0 };
      if (nw && traits.includes(nw) && (i === 0 || i === 2)) c.tr = nw; else if (r() < .10 + h * .30 && traits.length) c.tr = pick(traits); if (c.tr === 'vip') { if (L.length < 3 && !L.includes('soap')) L.push(...steps(pick(use.filter(k => k !== 'bath')) || use[0])); c.coat = pick(['putih', 'krim', 'snowy']); c.kit = 0; } if (has('muddy') && use.includes('bath') && (nw === 'muddy' && i < 2 || r() < .2)) { c.mud = 1; c.L = ['soap', 'rinse', 'towel']; }
      if (L.some(k => k[0] === 'b' && k !== 'brush' && k !== 'ball')) c.baju = 0; cats.push(c); t += has('twins') && (nw === 'twins' && i % 2 === 0 || r() < .16 + h * .14) ? .3 : gap * R(.75, 1.3);
    }
    if (has('feast') && (nw === 'feast' || num % 9 === 4)) for (let i = Math.floor(N * .55); i < Math.min(N, Math.floor(N * .55) + spots); i++) cats[i].t = cats[Math.floor(N * .55)].t + (i % 3) * .25;
    // the job: what must be done to finish
    const goals = ['happy', 'happy', 'happy']; if (has('clock')) goals.push('clock'); if (has('calm')) goals.push('calm'); const goal = nw === 'clock' || nw === 'calm' ? nw : pick(goals);
    const tools = ROLL.filter(k => cats.some(c => c.L.includes(k)) || (k === 'hand' && cats.some(c => c.tr === 'shy'))); if (cats.some(c => c.L.includes('grill'))) tools.unshift('pan'); for (const k of ROLL) if (tools.length < 3 && has(k === 'soap' || k === 'rinse' || k === 'towel' ? 'feast' : k[0] === 'b' && k.length === 5 && k !== 'brush' ? 'feast' : k === 'hand' ? 'hand' : k) && !tools.includes(k)) tools.push(k);
    const o = { di, num, h, place, sky, spots, cats, goal, tools, news, thief: has('thief') && (nw === 'thief' || r() < .22 + h * .25) ? R(9, 14) : 0, dark: has('dark') && sky === 'night' || nw === 'dark' ? R(8, 12) : 0, wind: has('wind') && (nw === 'wind' || r() < .16) ? R(13, 18) : 0, lives: goal === 'calm' ? 1 : [4, 3, 3][di], hand: [lerp(1.75, 1.05, p), lerp(1.25, .78, p), lerp(.92, .60, p)][di], seed: num + di * 1000 };
    // patience is set by playing the level through with a slow hand, and giving more time until every cat goes home happy
    o.pat = lerp(9.5, 6, h) * [num < 6 ? 1.8 : 1.35, 1.15, 1.04][di]; o.limit = 0; for (let i = 0; i < 60; i++) { const g = play(o, o.hand * [1.3, 1.12, 1.04][di]); if (g.won && !g.lost && (() => { const b = play(o, o.hand); return b.won && !b.lost; })()) { o.need = g.time; break; } o.pat *= 1.07; } if (goal === 'clock') o.limit = Math.ceil((o.need * [1.3, 1.18, 1.1][di] + 4) / 5) * 5;
    return o;
  };

  // ---- one game: use step(dt) for time and use / rub for the player. ev tells the picture what happened ----
  class Game {
    constructor(L) { this.L = L; this.t = 0; this.q = L.cats.map((c, i) => ({ ...c, i })); this.at = Array(L.spots).fill(null); this.happy = 0; this.lost = 0; this.hearts = 0; this.run = 0; this.best = 0; this.over = 0; this.ev = []; this.pan = null; this.thief = null; this.tNext = L.thief; this.dark = 0; this.dNext = L.dark; this.wNext = L.wind; this.r = rng(L.seed + 5); this.shakes = 0; }
    say(k, o) { this.ev.push({ k, ...o }); }
    get won() { return this.over > 0; }
    cat(i) { const c = this.at[i]; return c && c.st === 'wait' ? c : null; }
    wish(c) { return c.tr === 'shy' && !c.open ? 'hand' : c.L[c.s]; }
    seen(c) { return !(c.tr === 'shy' && !c.open) && !(c.tr === 'hide' && c.w > 3.2 && !(c.show > 0)) && this.dark <= 0; }
    step(dt) {
      if (this.over) return; this.t += dt; const L = this.L; if (L.limit && this.t > L.limit) return this.end(-1, 'late');
      // the next cat comes when it is time and there is a free place. an empty house gets one at once
      const free = this.at.indexOf(null), n = this.q[0]; if (n && free >= 0 && (this.t >= n.t || this.at.every(c => !c || c.st === 'out'))) { const F = this.at.map((c, i) => c ? -1 : i).filter(i => i >= 0), i = F[Math.floor(this.r() * F.length)]; this.q.shift(); const late = Math.max(0, this.t - n.t); for (const c of this.q) c.t += Math.min(0, 0) - Math.max(0, n.t - this.t) + Math.min(late, 1.2); this.at[i] = Object.assign(n, { sp: i, st: 'in', u: 0, s: 0, p: 1, got: 0, w: 0, zz: n.tr === 'sleepy' ? 4.5 + this.r() * 3 : 0, max: L.pat * (.62 + .38 * n.L.length) * (n.kit ? .9 : 1) * (n.tr === 'vip' ? 1.15 : 1) * (n.tr === 'shy' ? 1.12 : 1) }); this.say('in', { c: n }); }
      this.at.forEach((c, i) => {
        if (!c) return; c.u += dt; if (c.st === 'in') { if (c.u > 1.1) { c.st = 'wait'; c.u = 0; this.say('sit', { c }); } return; }
        if (c.st === 'out') { if (c.u > (c.ok ? 1.9 : 1.6)) this.at[i] = null; return; }
        if (c.st === 'busy') { if (c.u > c.d) this.next(c); return; }
        if (c.zz > 0) { c.zz -= dt; if (c.zz <= 0) this.say('wake', { c }); return; } c.w += dt; if (c.show > 0) c.show -= dt; if (c.rubT > 0) { c.rubT -= dt; return; }
        c.p -= dt / c.max / (1 + .1 * (this.boost || 0)); if (c.p <= 0 && this.guard?.()) c.p = .5; else if (c.p <= 0) { c.st = 'out'; c.u = 0; c.ok = 0; this.lost++; this.run = 0; this.say('sad', { c }); if (this.lost >= L.lives) this.end(-1, 'left'); }
      });
      if (this.pan) { this.pan.t += dt; if (this.pan.t > COOK && !this.pan.r) { this.pan.r = 1; this.say('ready'); } if (this.pan.t > COOK + BURN) { this.pan = null; this.say('burnt'); } }
      if (L.thief && !this.thief && this.t > this.tNext && this.at.some(c => c?.st === 'wait')) { this.thief = { t: 0, sp: this.at.findIndex(c => c?.st === 'wait'), side: this.r() < .5 ? -1 : 1 }; this.say('thief'); } if (this.thief) { const h = this.thief; h.t += dt; if (h.gone) { if (h.t > h.gone + 1) { this.thief = null; this.tNext = this.t + lerp(17, 10, L.h) + this.r() * 6; } } else if (h.t > 5) { h.gone = h.t; h.ate = 1; const c = this.at[h.sp]; if (c?.st === 'wait') c.p = Math.max(.12, c.p - .25); this.say('stole', { c }); } }
      if (L.dark) { if (this.dark > 0) this.dark += dt; else if (this.t > this.dNext) { this.dark = .01; this.say('dark'); } } if (L.wind && this.t > this.wNext) { this.wNext = this.t + 16 + this.r() * 6; this.shakes++; this.say('wind'); }
      if (!this.q.length && this.at.every(c => !c || c.st === 'out')) this.end(1);
    }
    end(v, why) { if (this.over) return; this.over = v; this.why = why; const m = this.L.cats.length * 3, k = this.hearts / m; this.stars = v > 0 ? k >= [.62, .66, .70][this.L.di] && !this.lost ? 3 : k >= [.42, .46, .50][this.L.di] ? 2 : 1 : 0; this.time = this.t; this.say(v > 0 ? 'win' : 'lose'); }
    next(c) { c.s++; c.got = 0; c.u = 0; if (c.s >= c.L.length) { c.st = 'out'; const n = c.p > .6 ? 3 : c.p > .3 ? 2 : 1; c.ok = n; this.happy++; this.run++; this.best = Math.max(this.best, this.run); this.hearts += n; this.say('happy', { c, n }); } else { c.st = 'wait'; c.w = 0; c.p = Math.min(1, c.p + .22); this.say('more', { c }); } }
    // one tap with a tool on a place
    use(k, i) {
      const c = this.cat(i); if (!c || this.over) return 0; if (c.zz > 0) { c.p = Math.max(.15, c.p - .3); c.zz = 0; this.say('grump', { c }); return -1; } const w = this.wish(c), t = T[k]; c.show = 1.2;
      if (k === 'hand' && w !== 'hand') { c.show = 2.6; this.say('peek', { c }); return 0; } if (t.rub && w === k) return 0; if (k !== w) { if (c.miss && this.t - c.miss < .5) return 0; c.miss = this.t; c.p = Math.max(.02, c.p - .12); this.run = 0; this.say('no', { c, k }); return -1; }
      c.got += 1 / t.tap; if (c.got > .99) { c.st = 'busy'; c.u = 0; c.d = t.d; c.k = k; } this.say('give', { c, k }); return 1;
    }
    // rubbing with a tool. a: how much
    rub(k, i, a) { const c = this.cat(i); if (!c || this.over || c.zz > 0 || this.wish(c) !== k || !T[k].rub) return 0; c.got += a / T[k].rub; c.rubT = .25; c.k = k; if (c.got >= 1) { if (c.tr === 'shy' && !c.open) { c.open = 1; c.got = 0; c.w = 0; this.say('open', { c }); if (c.L[0] === 'hand') this.next(c); } else { this.say('rubbed', { c, k }); this.next(c); } } return 1; }
    cook() { if (this.over) return 0; if (!this.pan) { this.pan = { t: 0 }; this.say('cook'); return 1; } if (this.pan.r) { this.pan = null; this.say('take'); return 2; } return 0; }
    shoo() { const h = this.thief; if (!h || h.gone) return 0; h.gone = h.t; this.say('shoo'); return 1; }
    lamp() { if (this.dark <= 0) return 0; this.dark = 0; this.dNext = this.t + 15 + this.r() * 6; this.say('lamp'); return 1; }
  }

  // ---- a simple player: always helps the cat that will leave first. hand: seconds it needs to see, choose and move ----
  const play = (L, hand) => {
    const g = new Game(L), dt = .1; let busy = 0, held = false, job = null; while (!g.over && g.t < 900) {
      g.step(dt); g.ev.length = 0; if ((busy -= dt) > 0) continue;
      if (job) { const c = g.at[job.i]; if (c === job.c && g.cat(job.i) && g.wish(c) === job.k) { if (T[job.k].rub) { g.rub(job.k, job.i, dt / 1.5 * .8); continue; } g.use(job.k, job.i); if (job.k === 'grill') held = false; if (c.st === 'wait' && c.got > 0) { busy = .4; continue; } } job = null; }
      if (g.dark > 0) { busy = hand; g.lamp(); continue; } if (g.thief && !g.thief.gone && g.thief.t > hand * .5) { busy = hand * .7; g.shoo(); continue; }
      const grill = g.at.some(c => c && c.st !== 'out' && c.L.slice(c.s).includes('grill')); if (grill && !held && (!g.pan || g.pan.r)) { busy = hand * .6; if (g.cook() === 2) held = true; continue; }
      let b = null; g.at.forEach((c, i) => { if (!g.cat(i) || c.zz > 0) return; const k = g.wish(c); if (k === 'grill' && !held) return; const s = c.p * c.max; if (!b || s < b.s) b = { s, i, k, c }; }); if (b) { job = b; busy = hand; }
    } return g;
  };
  return { T, ROLL, NEW, COOK, BURN, CH, level, Game, play };
})();
