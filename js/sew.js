// Rules and level maker for Button Box. No drawing here, so the automatic player can test every level quickly.
BG.sew = (() => {
const { rng } = BG, COUNT = 1000, PER = 25, OLD = 20;
const hash = (a, b, c = 0, d = 0) => { let h = Math.imul(a + 0x9E37, 0x85EBCA6B) ^ Math.imul(b + 0x1337, 0xC2B2AE35) ^ Math.imul(c + 0x51ED, 0x27D4EB2F) ^ Math.imul(d + 0xA5A5, 0x165667B1); h = Math.imul(h ^ h >>> 15, 0x2C1B3C6D); h = Math.imul(h ^ h >>> 12, 0x297A2D39); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
// two letters for each level: which variant was chosen, and how many moves it gives. Made by the automatic player.
let TABLE = `(,(,(3(1(2(2(4(4(6(5(7(7(8(9(:(<(;(>(>(A)*(3(+(,(8(2(/(9(9*5()(,(0(7(B(0(*(.(7)-(.(,)*(.(H(4(7)0(>(A()(,(-)-(1()(/(*)+(0()()()(,(.(*(*(,(.(1(.(.(,(,(,)1(4(,(2(8()).(.(1(3(+)6(*(<)3(&(+(1(.),(2(:(,(/)3('(.(0(+(*()(1(*(B(/(/)*(1(4(4(/(+(,(9(6(*(4(,(8(6(2(+(9(.(F(*(4(/(.(-))(.(8(.*1)2((()(0()(/(/(*(*(A(1(3(9(2(4)((.(;);(8(0(+(1(,(=),(/(1(=(,(((+(@(*(D)()-(-())0(,()())*(/()(/(.(((*(*(()))'*,(+(,(,),(1(-('(6(4(9(/(,(,(6(.*4(0(**0(.(,(-(3(')3(((((1(,)()'()(4(((8(-(((/(.(;(-(,(.(/(=(+(.)0)4(8(8(+(,(5(<(,(.(-).(,()(+(+*.(+()(*(3(-)-)'(((((,(B(&(.()(*(+(*(((2(3(0(*(1(*(0(0(*('(6)/(0(&(2()(3(0(+(+(+).(/(((-(((<(,(-(8**(5(+(/(2(0(0(/(2)2(<(/)/(-(*(7(((3(0(6(<(A(6()(-(+(;)0)+(0)6(4(9(0()(1(/)-(/(8(0(;(0(-(+()),(5(0)/)6(3(.(1()(+(=(7(.(-(>)@).(4(*(*)5(5()(3(0(2(*(&(()*(-),()()))(-(,(*()),(-(+(-(,(*(+(4(,(2+/(*(((-(3)1(1(0)()/)+(.(2(*(/),(3(8(((-()(/(+(/(,(:))*0(2(3(,(,(?(*(-)5(<(<(*(,(/(.(4(-(1(C(7(7(&())/(-(-(+(,(0(/(5(4(3))(1(4(*(1(+*((1(.(1(.(,(*(*(,('(3(*)()+(((0(5(())()(,(6()(())(0)1(**'()(((.(*(,*((&(2(((+(1(.)0(&(.()(:*-*'(,(4(,)4(*(((,)-),(&(*(1(.(0(+(((+(((,(5+)(/(/(+*+((('(+(.(-(-(0(*(,(*(6).(4(8(*)/(-(A(,(.(/).(+*5(.(5)D(0*/(1)+(5(/(*()(/(1(8(.(*(+(((2(B(.()(C(0(0(,(,(-(2(*(.(2)-)=(5(/(*(+(+(2(.*-(>*/)6(4(,(-(=(1(,(5(2(.(0(-(*(B(.(,()(.)>(*(4()(-),(,)*(+(.)')+)*(,('(.(+(3()(,(((.).(&()(().(*(,(.())+)+(&())&(+(+(-(0(/('(/(-()(,(/(-(1(7(+(1)9(*(4(((1(/(-(2(/),(4(-(1(0(/(4)-(-(-(/(1)'(*(.(.),(+)'(3))(7()(:)*(*(,(*(((-)+)&(+(((*(+(/(+):)+(0(0(,(,(&)<(*(:('(-)/(/(((/(,()(((,(.(,(*(3)*((())8(')((.*.(.()(&(()+(,))(&(/(*(*(+*((.(0(,)'()('(0(<(=()(7(0(0)4(0)0(3(0+3(/(/(0(-(4(-(/)+(0(=(&(((-(((*))('('(((/('()(*(-(-(,)((+(+()()()(2(-(.(((,(2(2(0)-(-(-(.(?(3(*(');(:(((()2()(.(-)9(-(0)-()(.()(5()(1(3)8(*(/(&(*(0(,(1(3(+(A(6(<(0(1)1(1(0(-()(**+(0(((/(2(8(/(-(7)0(2(2('*').(,(@(/()*<(1*:(1(3(4(6(A(3(.(/(,(0)-(1(+(6(?))(-(-(-(9(,(,(0(-(7(*(7)+(0(6(+()(*(0)+(/(3(;)6);(0(4(0(0(:(2(1(<)6*;(+(+(3(/)9(,)*(2(6*/(.(,(/).(9(+(((3)5(2(0(*),(3(7(1(3)7(9)3(1(8(4(-(1(*(1)1(+(:(&(3(.(,(:(2(1(3(.)B`;
const FEAT = ['tear', 'knot', 'seam', 'pearl', 'moth', 'thimble', 'tin', 'dye', 'ribbon'];
const NEWS = {
  tear: 'New: torn cloth. Sew a thread over each tear to mend it.', knot: 'New: tangled buttons. Clear buttons beside them to loosen the wool.', seam: 'New: thick seams. A thread cannot cross them.',
  pearl: 'New: pearl buttons. A pearl matches every colour.', moth: 'New: moths. They fly after every move. Sew through a moth to catch it.', thimble: 'New: brass thimbles. Clear the buttons under them so they drop out.',
  tin: 'New: button tins. Clear beside a tin to knock it open. It turns its neighbours into one colour.', dye: 'New: dye pots. A button that rests on one changes colour after each move.', ribbon: 'New: moving ribbon. This row slides one place after every move.'
};
const wave = n => [.05, .2, .35, .5, .65, .3, .5, .65, .82, 1][n % 10];
const feats = ch => { if (!ch) return []; if (ch <= 9) return [FEAT[ch - 1], ...(ch > 2 ? [FEAT[Math.floor(hash(7, ch) * (ch - 1))]] : [])]; const a = FEAT.map((f, i) => [hash(41, ch, i), f]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return a.slice(0, 3 + (ch > 22 ? 1 : 0)); };
function mask(r, nx, ny, w) { // left and right always match, and every column keeps at least three places
  const m = Array.from({ length: nx }, () => Array(ny).fill(true)), q = Math.floor(r() * 9), h = nx >> 1, off = (i, j) => { m[i][j] = m[nx - 1 - i][j] = false; };
  if (q === 1) { off(0, 0); off(0, ny - 1); } else if (q === 2) { off(0, 0); off(0, 1); off(1, 0); } else if (q === 3) { off(h, 0); if (ny > 5) off(h, ny - 1); } else if (q === 4) { off(h, ny >> 1); off(h - 1, ny >> 1); } else if (q === 5) { off(1, 2); if (ny > 6) off(1, ny - 3); } else if (q === 6) { off(0, ny - 1); off(0, ny - 2); off(1, ny - 1); } else if (q === 7) { off(0, ny >> 1); off(h, ny >> 1); } else if (q === 8) { off(0, 0); off(0, ny - 1); off(h, ny >> 1); }
  return m;
}
function gen(n, salt) {
  const t = TABLE.charCodeAt(n * 2) - 40, mv = TABLE.charCodeAt(n * 2 + 1) - 30; if (salt === undefined) salt = t >= 0 ? t : 0;
  const ch = Math.floor(n / PER), w = wave(n), r = rng(n * 7919 + salt * 104729 + 5), L = { n, ch, w, seed: n * 13 + salt * 100003 + 1, nx: 6, ny: 7, goals: [], moves: mv > 0 ? mv : 30, pearl: 0, knots: 0, tears: 0, moths: 0, thimbles: 0, tins: 0, seams: [], dyes: [], ribbons: [], use: [], cols: [0, 1, 2, 3, 4] };
  if (n < OLD) { // the first twenty boxes keep the goals they always had
    const r = rng(n * 77 + 5), k = Math.min(3, 1 + Math.floor((n + 1) / 3) + (n > 1 ? 1 : 0)), ids = [0, 1, 2, 3, 4].map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    L.goals = ids.slice(0, k).map(c => ({ t: 'col', c, n: Math.round((9 + n * 1.1 + r() * 4) * (k === 1 ? 1.3 : k === 2 ? 1 : .85)) })); if (!(mv > 0)) L.moves = Math.round(L.goals.reduce((s, g) => s + g.n, 0) / 2.75) + (n < 3 ? 9 : n < 9 ? 5 : 4); L.mask = mask(() => 0, 6, 7); return L;
  }
  const F = feats(ch), p = n % PER, own = ch > 0 && ch <= 9; L.nx = 7; L.ny = r() < .5 ? 6 : 7; L.mask = n % PER === 0 ? mask(() => 0, L.nx, L.ny) : mask(r, L.nx, L.ny, w); if (n < 25) return more(L, r, w);
  if (own) { L.use = [F[0]]; if (p > 5 && F[1] && F[1] !== F[0] && r() < .5) L.use.push(F[1]); } else { const k = Math.min(F.length, 1 + (r() < .75 ? 1 : 0) + (w > .6 && r() < .6 ? 1 : 0)); L.use = F.map(f => [r(), f]).sort((a, b) => a[0] - b[0]).slice(0, k).map(a => a[1]); if (p === 0) L.use = F.slice(0, 2); }
  L.isNew = own && p === 0 ? NEWS[F[0]] : ''; return more(L, r, w);
}
function more(L, r, w) {
  const u = f => L.use.includes(f), it = (a, b) => Math.round(a + (b - a) * (w * .75 + r() * .25)), hard = w > .6;
  const pal = [0, 1, 2, 3, 4, 5].map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]), blocks = u('knot') + u('tin') + u('seam'); L.cols = pal.slice(0, hard && !blocks && r() < .4 ? 6 : blocks || r() < .3 ? 4 : 5).sort();
  if (u('tear')) { L.tears = it(5, 16); L.deep = hard && r() < .5; L.goals.push({ t: 'tear', n: 0 }); }
  if (u('knot')) { L.knots = it(5, 13); L.tight = hard; L.goals.push({ t: 'knot', n: 0 }); }
  if (u('moth')) { L.moths = it(2, 5); L.goals.push({ t: 'moth', n: 0 }); }
  if (u('thimble')) { L.thimbles = it(1, 4); L.goals.push({ t: 'thimble', n: 0 }); }
  if (u('tin')) { L.tins = it(2, 5); if (L.goals.length < 2) L.goals.push({ t: 'tin', n: 0 }); }
  if (u('pearl')) L.pearl = .03 + r() * .03;
  if (u('seam')) { // straight seams between two rows or columns, always the same on both sides
    const a = Math.floor(r() * 4), { nx, ny } = L, V = (i, j0, j1) => { for (let j = j0; j < j1; j++) L.seams.push(['v', i, j]); }, H = (j, i0, i1) => { for (let i = i0; i < i1; i++) L.seams.push(['h', i, j]); };
    if (a === 0) { V(1, 1, ny - 1); V(nx - 3, 1, ny - 1); } else if (a === 1) { H((ny >> 1) - 1, 0, 3); H((ny >> 1) - 1, nx - 3, nx); } else if (a === 2) { V(2, 0, 3); V(nx - 4, ny - 3, ny); } else { H(1, 1, nx - 1); H(ny - 3, 1, nx - 1); }
  }
  if (u('dye')) { const k = 1 + (r() < .6 ? 1 : 0) + (w > .5 ? 1 : 0); for (let i = 0; i < k; i++) L.dyes.push([Math.floor(r() * L.nx), 1 + Math.floor(r() * (L.ny - 1)), L.cols[i % L.cols.length]]); }
  if (u('ribbon')) { const j = 1 + Math.floor(r() * (L.ny - 2)); L.ribbons.push([j, 1]); if (hard || r() < .3) { const q = j > 2 ? j - 2 : j + 2; if (q < L.ny) L.ribbons.push([q, -1]); } }
  if (L.goals.length < 3 && r() < .16 && w > .25) L.goals.push({ t: 'long', n: it(2, 5) });
  const room = Math.max(L.goals.length ? 0 : 1, Math.min(2, 3 - L.goals.length)), k = L.goals.length ? Math.min(room, r() < .7 ? 1 : 2) : 1 + Math.floor(r() * 3), order = L.cols.map(c => [r(), c]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < k; i++) L.goals.push({ t: 'col', c: order[i][1], n: Math.round((L.goals.length > k ? it(12, 24) : it(16, 34)) / (k > 2 ? 1.35 : 1)) });
  return L;
}
class Box {
  constructor(L) {
    Object.assign(this, { L, nx: L.nx, ny: L.ny, mask: L.mask, moves: L.moves, turn: 0, score: 0, cnt: Array(L.nx).fill(0), sm: new Set(L.seams.map(s => s.join())) }); const r = rng(L.seed + 77), cells = [];
    this.tear = L.mask.map(a => a.map(() => 0)); this.dye = L.mask.map(a => a.map(() => -1)); for (const [i, j, c] of L.dyes) if (L.mask[i][j]) this.dye[i][j] = c;
    this.g = L.mask.map((a, i) => { const col = a.map(() => null); for (let j = L.ny; j--;) if (a[j]) { col[j] = this.fresh(i); cells.push([i, j]); } return col; });
    const take = f => { for (let t = 0; t < 60; t++) { const c = cells[Math.floor(r() * cells.length)]; if (f(...c)) return c; } return null; }, plain = (i, j) => { const o = this.g[i][j]; return o.k >= 0 && !o.knot && !o.moth; }, sym = (n, f, put) => { while (n > 0) { const c = take(f); if (!c) break; put(...c); n--; const q = [L.nx - 1 - c[0], c[1]]; if (n > 0 && q[0] !== c[0] && L.mask[q[0]][q[1]] && f(...q)) { put(...q); n--; } } };
    sym(L.tears, (i, j) => !this.tear[i][j], (i, j) => { this.tear[i][j] = L.deep && r() < .4 ? 2 : 1; });
    sym(L.knots, plain, (i, j) => { this.g[i][j].knot = L.tight && r() < .35 ? 2 : 1; });
    sym(L.tins, (i, j) => plain(i, j) && j > 0, (i, j) => { this.g[i][j] = { k: -1, t: 'tin', c: L.cols[Math.floor(r() * L.cols.length)], hp: 2 }; });
    sym(L.moths, plain, (i, j) => { this.g[i][j].moth = 1; });
    sym(L.thimbles, (i, j) => plain(i, j) && j === L.mask[i].indexOf(true) && L.mask[i].filter(Boolean).length > 3, (i, j) => { this.g[i][j] = { k: -1, t: 'thimble' }; });
    this.goals = L.goals.map(z => ({ ...z })); for (const z of this.goals) { if (z.t === 'tear') z.n = this.sum((o, i, j) => this.tear[i][j]); if (z.t === 'knot') z.n = this.sum(o => o.knot); if (z.t === 'moth') z.n = this.sum(o => o.moth); if (z.t === 'tin' || z.t === 'thimble') z.n = this.sum(o => o.t === z.t); z.m = z.n; }
    this.goals = this.goals.filter(z => z.n > 0); if (!this.live()) this.shake();
  }
  sum(f) { let s = 0; this.each((o, i, j) => { s += +f(o, i, j) || 0; }); return s; }
  each(f) { for (let i = 0; i < this.nx; i++) for (let j = 0; j < this.ny; j++) if (this.mask[i][j]) f(this.g[i][j], i, j); }
  fresh(i) { const { L } = this, a = hash(L.seed, i, this.cnt[i]++), b = hash(L.seed, i, this.cnt[i], 5); return b < L.pearl ? { k: 9 } : { k: L.cols[Math.floor(a * L.cols.length)] }; }
  ok(i, j) { const o = this.g[i]?.[j]; return !!o && o.k >= 0 && !o.knot; }
  step(i, j, a, b) { // may a thread go from one button to the next?
    if (Math.abs(i - a) > 1 || Math.abs(j - b) > 1 || (i === a && j === b)) return false; if (!this.sm.size) return true; const x = Math.min(i, a), y = Math.min(j, b);
    if (i !== a && (this.sm.has(`v,${x},${j}`) || this.sm.has(`v,${x},${b}`))) return false; return !(j !== b && (this.sm.has(`h,${i},${y}`) || this.sm.has(`h,${a},${y}`)));
  }
  col(ch) { for (const [i, j] of ch) if (this.g[i][j].k < 9) return this.g[i][j].k; return 9; }
  can(ch, i, j) { if (!this.ok(i, j) || ch.some(c => c[0] === i && c[1] === j)) return false; if (!ch.length) return true; const l = ch[ch.length - 1], k = this.col(ch), o = this.g[i][j].k; return this.step(l[0], l[1], i, j) && (k === 9 || o === 9 || o === k); }
  near(i, j) { const r = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (this.ok(i + a, j + b) && this.step(i, j, i + a, j + b)) r.push([i + a, j + b]); return r; }
  live() { // three in a row that could be sewn
    for (let i = 0; i < this.nx; i++) for (let j = 0; j < this.ny; j++) { if (!this.ok(i, j)) continue; const n = this.near(i, j), k = this.g[i][j].k; for (let a = 0; a < n.length; a++) for (let b = a + 1; b < n.length; b++) { const q = [k, this.g[n[a][0]][n[a][1]].k, this.g[n[b][0]][n[b][1]].k].filter(k => k < 9); if (q.every(k => k === q[0])) return true; } } return false;
  }
  shake() { for (let t = 0; t < 200; t++) { this.each((o, i, j) => { if (o.k >= 0 && o.k < 9) o.k = this.L.cols[Math.floor(hash(this.L.seed, i * 16 + j, this.turn, 900 + t) * this.L.cols.length)]; }); if (this.live()) return true; } this.each(o => { o.knot = 0; }); return this.live(); }
  goal(t, n, c) { const z = this.goals.find(z => z.t === t && z.n > 0 && (t !== 'col' || z.c === c)); if (z) z.n = Math.max(0, z.n - n); return z; }
  sew(ch) { // one move. Returns what happened, for the drawing
    const { nx, ny, g } = this, ev = { gone: [], snips: [], loose: [], tins: [], caught: [], mended: [], drops: [], dyed: [], made: null, col: this.col(ch) }, seen = new Set(), q = [], add = (i, j) => { const k = i * 16 + j; if (seen.has(k) || !g[i]?.[j]) return; seen.add(k); q.push([i, j]); };
    this.moves--; this.turn++; const last = ch[ch.length - 1], kind = ch.length >= 9 ? 'iron' : ch.length >= 6 ? 'sci' : null; for (const c of ch) add(...c); const hit = new Set();
    for (let n = 0; n < q.length; n++) {
      const [i, j] = q[n], o = g[i][j]; if (o.t === 'thimble') { seen.delete(i * 16 + j); continue; } if (o.t === 'tin') { hit.add(o); continue; } if (o.knot) { hit.add(o); continue; }
      if (o.sci) { ev.snips.push([i, j, 'sci']); for (let a = 0; a < nx; a++) add(a, j); for (let b = 0; b < ny; b++) add(i, b); } if (o.iron) { ev.snips.push([i, j, 'iron']); for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) add(i + a, j + b); }
      const c = o.k === 9 ? ev.col : o.k; ev.gone.push({ i, j, o, c, z: this.goal('col', 1, c) }); this.score += 10; if (o.moth) { ev.caught.push([i, j]); this.goal('moth', 1); this.score += 60; } if (this.tear[i][j]) { this.tear[i][j]--; ev.mended.push([i, j]); this.goal('tear', 1); this.score += 20; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = g[i + a]?.[j + b]; if (p && (p.knot || p.t === 'tin')) hit.add(p); }
    }
    this.score += Math.max(0, ch.length - 3) * 15; if (ch.length >= 7 && this.goal('long', 1)) ev.long = true;
    const dead = new Set(ev.gone.map(e => e.o)); this.each((o, i, j) => { if (!hit.has(o)) return; if (o.t === 'tin') { o.hp--; ev.tins.push([i, j, o.hp]); if (o.hp <= 0) { dead.add(o); this.goal('tin', 1); this.score += 80; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = g[i + a]?.[j + b]; if (p && !dead.has(p) && p.k >= 0 && p.k < 9) { p.k = o.c; ev.dyed.push(p); } } } } else { o.knot--; ev.loose.push([i, j, o.knot]); this.goal('knot', 1); this.score += 15; } });
    if (kind) { const o = { k: ev.col }; o[kind] = 1; ev.made = o; g[last[0]][last[1]] = o; }
    this.fall(dead); let more = true; while (more) { more = false; const out = new Set(); for (let i = 0; i < nx; i++) { const j = this.mask[i].lastIndexOf(true), o = g[i][j]; if (o?.t === 'thimble') { out.add(o); ev.drops.push([i, j, o]); this.goal('thimble', 1); this.score += 120; more = true; } } if (more) this.fall(out); }
    for (const [j, d] of this.L.ribbons) { const at = []; for (let i = 0; i < nx; i++) if (this.mask[i][j]) at.push(i); const o = at.map(i => g[i][j]); at.forEach((i, n) => { const f = at[(n - d + at.length) % at.length], p = o[(n - d + at.length) % at.length]; g[i][j] = p; p.slide = f - i; }); }
    this.each((o, i, j) => { if (o.moth && !o.fly) { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => { const p = g[a]?.[b]; return p && p.k >= 0 && !p.moth && !p.knot && !p.fly; }); if (n.length) { const [a, b] = n[Math.floor(hash(this.L.seed, this.turn, i * 16 + j, 3) * n.length)], p = g[a][b]; o.moth = 0; p.moth = 1; p.fly = [i - a, j - b]; } } }); this.each(o => { if (o.fly) { o.from = o.fly; o.fly = 0; } });
    this.each((o, i, j) => { const d = this.dye[i][j]; if (d >= 0 && o.k >= 0 && o.k < 9 && o.k !== d) { o.k = d; ev.dyed.push(o); } });
    if (!this.won && !this.live()) ev.shaken = this.shake(); return ev;
  }
  fall(dead) { const { g, ny } = this; for (let i = 0; i < this.nx; i++) { const at = []; for (let j = 0; j < ny; j++) if (this.mask[i][j]) at.push(j); const keep = []; for (const j of at) { const o = g[i][j]; if (!dead.has(o)) keep.push([o, j]); } const m = at.length - keep.length; if (!m) continue; const top = at[0]; for (let n = 0; n < at.length; n++) { const j = at[n]; if (n < m) continue; const [o, was] = keep[n - m]; g[i][j] = o; o.fall = (o.fall || 0) + j - was; } for (let n = m; n--;) { const o = this.fresh(i); g[i][at[n]] = o; o.fall = at[n] - top + m + .4; } } }
  get won() { return this.goals.every(z => z.n <= 0); }
}
return { COUNT, PER, OLD, FEAT, NEWS, gen, Box, wave, feats, table: t => { TABLE = t; } };
})();
