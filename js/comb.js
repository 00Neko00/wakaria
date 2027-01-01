// Rules and level maker for Honey Glass. No drawing here, so the automatic player can test every level quickly.
BG.comb = (() => {
const { rng } = BG, COUNT = 500, PER = 25, R = 4;
const cells = [], AT = {}, key = (q, r) => (q + 9) * 32 + r + 9; for (let r = -R; r <= R; r++) for (let q = -R; q <= R; q++) if (Math.abs(q + r) <= R) { AT[key(q, r)] = cells.length; cells.push([q, r]); }
const at = (q, r) => { const i = Math.abs(q) > R || Math.abs(r) > R ? undefined : AT[key(q, r)]; return i === undefined ? -1 : i; }, DIR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], NB = cells.map(([q, r]) => DIR.map(([a, b]) => at(q + a, r + b)).filter(i => i >= 0));
const dist = ([q, r]) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)), turn = c => c.map(([q, r]) => [-r, q + r]), flip = ([q, r]) => [-q - r, r];
const SHAPES = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [-1, 0]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [-1, 1]], [[0, 0], [1, 0], [2, 0], [-1, 0]], [[0, 0], [1, 0], [0, 1], [-1, 1]], [[0, 0], [1, 0], [-1, 0], [0, 1]], [[0, 0], [1, -1], [-1, 0], [0, 1]], [[0, 0], [1, 0], [-1, 1], [-1, 0]]];
let TABLE = `(((F(-(F):(F(4(F(3(F(5(F)3(F(4(F(4(F)6(F(/(F(3(F(F(F18(F.?(F(:(F(4(F/7(F(7(F/>(F*:(F)7(F)A(F)D(F*@(F(<(F(5(F(>(F)1(F+=(F(;(F-;(F)@(F(=(F*1(F)>(F*<(F(F(F)0(F)6(F)2(F*C(F*6(F*4(F(<(F(=(F*7(F(?(F(;(F,6(F(1(F)0(F(+(F(=(F+0(F)7(F(/(F(3(F+7(F(7(F*@(F(1(F(F(F(/(F(0(F(1(F(-(F)=(F(0(F)5(F*6(F(-(F(0(F(1(F)/(F(3(F(4(F(4(F(3(F(5(F(3(F(3(F-0(F(3(F(3(F(3(F(-(F(F(F+6(F-9(F(/(F)6(F(,(F(0(F+-(F)0(F)6(F).(F(3(F(;(F(-(F(-(F3:(F(2(F,;(F(0(F)-(F(2(F.:(F(0(F(<(F+8(F(F(F)B(F(D(F).(F(5(F24(F+3(F(9(F(2(F)5(F)4(F)3(F)8(F(@(F(3(F,*(F)A(F)3(F+5(F)/(F)9(F-3(F*5(F(9(F*4(F(F(F,3(F0B(F(*(F).(F*0(F)0(F(9(F*:(F)3(F,6(F+3(F(8(F)+(F(5(F.1(F(6(F).(F(6(F(3(F.0(F,9(F(4(F(=(F*6(F(F(F)3(F)2(F*;(F)0(F+<(F*;(F+,(F)3(F(>(F(9(F+,(F(.(F+/(F*0(F(>(F)5(F-;(F(8(F,-(F,9(F+3(F*8(F)=(F(3(F(F(F*2(F+/(F)-(F(9(F+<(F*6(F)/(F(9(F)/(F/:(F+=(F)2(F+,(F(9(F)D(F(2(F-3(F*:(F(2(F84(F(7(F06(F)0(F(6(F(F(F(0(F*1(F*B(F)1(F(1(F(;(F(4(F(1(F).(F*?(F(-(F(1(F*@(F/D(F*5(F*0(F09(F(9(F)+(F(B(F,2(F*1(F(1(F+7(F(F(F.5(F(-(F(+(F*+(F(7(F.A(F+<(F(5(F*-(F,5(F)C(F08(F`;
const wave = n => [.05, .2, .35, .5, .65, .3, .5, .65, .82, 1][n % 10], isFit = n => n < 4 ? n === 1 || n === 3 : n % PER === PER - 1 || n % 2 === 1;
// what is new in each chapter. l = levels where lines clear, f = levels where every piece must fit
const L_NEW = ['', 'honey', 'resin', 'nut', 'fly', 'cut', 'wasp'], F_NEW = ['', 'mark', 'spare', 'nut'];
const NEWS = { honey: 'New: honey drops. Clear a line through a drop to collect it.', resin: 'New: blocks of amber. A line through one breaks it. Dark ones need two lines.', nut: 'New: pieces with a brass nut. They cannot turn.', fly: 'New: fireflies. They move after every piece. Put glass on one to catch it.', cut: 'New: windows with other shapes. Shorter lines are quicker to fill.', wasp: 'New: a wasp. After every fourth piece it closes one empty place with grey wax.',
  mark: 'New: painted dots. A dot needs glass of the same colour.', spare: 'New: one piece too many. Find the piece that does not belong.', fnut: 'New: pieces with a brass nut. They cannot turn.' };
const pickN = (a, n, r) => a.map(v => [r(), v]).sort((x, y) => x[0] - y[0]).slice(0, n).map(x => x[1]);
const orbit = (i, g) => { const s = new Set([i]), add = f => { for (const k of [...s]) { const j = at(...f(cells[k])); if (j >= 0) s.add(j); } }, t = ([q, r]) => [-r, q + r]; if (g === 1) add(flip); else if (g === 2) add(c => t(t(t(c)))); else if (g === 3) { add(c => t(t(c))); add(c => t(t(c))); add(flip); } else if (g === 4) for (let k = 0; k < 6; k++) add(t); else if (g === 5) { add(flip); add(c => t(t(t(c)))); } return [...s]; };
function region(r, want) { // a window with matching sides, always in one piece
  for (;;) { const g = 1 + Math.floor(r() * 5), s = new Set(orbit(at(0, 0), g)); let k = 0; while (s.size < want && k++ < 80) { const e = [...new Set([...s].flatMap(i => NB[i]))].filter(i => !s.has(i)); if (!e.length) break; const o = orbit(e[Math.floor(r() * e.length)], g); if (s.size + o.length <= want + 2) o.forEach(i => s.add(i)); } if (r() < .35 && s.size > want - 3) { s.delete(at(0, 0)); } if (Math.abs(s.size - want) < 3 && joined(s)) return s; }
}
const joined = s => { const q = [[...s][0]], v = new Set(q); while (q.length) for (const j of NB[q.pop()]) if (s.has(j) && !v.has(j)) { v.add(j); q.push(j); } return v.size === s.size; };
function split(r, s, n) { // cut the window into n pieces of glass of 2 to 5 cells
  for (let t = 0; t < 400; t++) {
    const own = new Map(), P = []; let ok = true;
    while (own.size < s.size && ok) { const free = [...s].filter(i => !own.has(i)), deg = i => NB[i].filter(j => s.has(j) && !own.has(j)).length, m = Math.min(...free.map(deg)), st = free.filter(i => deg(i) === m), c = [st[Math.floor(r() * st.length)]], left = s.size - own.size, size = P.length === n - 1 ? left : Math.max(2, Math.min(5, Math.round(left / (n - P.length) + (r() - .5) * 2.2))); own.set(c[0], P.length); while (c.length < size) { const e = [...new Set(c.flatMap(i => NB[i]))].filter(i => s.has(i) && !own.has(i)); if (!e.length) break; e.sort((a, b) => deg(a) - deg(b)); const j = e[r() < .6 ? 0 : Math.floor(r() * e.length)]; c.push(j); own.set(j, P.length); } if (c.length < 2 || c.length > 5) ok = false; P.push(c); if (P.length > n) ok = false; }
    if (ok && P.length === n) return P;
  } return null;
}
function norm(c) { const q = Math.round(c.reduce((a, b) => a + b[0], 0) / c.length), r = Math.round(c.reduce((a, b) => a + b[1], 0) / c.length); return c.map(([a, b]) => [a - q, b - r]); }
const canon = c => { let best = null, k = c; for (let t = 0; t < 6; t++) { const m = [...k].sort((a, b) => a[0] - b[0] || a[1] - b[1]), s = m.map(p => (p[0] - m[0][0]) + ',' + (p[1] - m[0][1])).join(' '); if (!best || s < best) best = s; k = turn(k); } return best; };
function gen(n, salt) {
  const t = TABLE.charCodeAt(n * 2) - 40, mv = TABLE.charCodeAt(n * 2 + 1) - 30; if (salt === undefined) salt = t >= 0 ? t : 0;
  const ch = Math.floor(n / PER), p = n % PER, r = rng(n * 6101 + salt * 91813 + 17), w = Math.min(1, wave(n) * (.45 + Math.min(.55, ch * .06)) + Math.min(.25, ch * .012)), fit = isFit(n), L = { n, ch, w, fit, seed: n * 17 + salt * 70001 + 3, use: [], goals: [], moves: mv > 0 ? mv : 40, news: '' };
  L.cols = pickN([0, 1, 2, 3, 4, 5, 6], fit ? 7 : ch < 1 ? 4 : 5, r);
  if (fit) {
    const last = p === PER - 1, k = n < 4 ? 3 : Math.min(10, Math.round(3.3 + w * 5.6 + r() * .8) + (last ? 1 : 0)), size = Math.min(47, Math.round(k * (3.5 + r() * .7))); let s, P = null; while (!P) { s = region(r, size); P = split(r, s, k); }
    const c = ch <= 3 ? [F_NEW[ch], ...(ch > 1 && r() < .4 ? [F_NEW[1 + Math.floor(r() * (ch - 1))]] : [])] : pickN(F_NEW.slice(1), r() < .25 ? 0 : r() < .6 ? 1 : 2, r); L.use = ch && p < 2 && ch <= 3 ? [F_NEW[ch]] : c.filter((v, i) => v && c.indexOf(v) === i); if (ch && ch <= 3 && p === 1) L.news = NEWS[ch === 3 ? 'fnut' : F_NEW[ch]];
    L.mask = s; const col = P.map((_, i) => L.cols[i % 7]); if (P.length > 7) for (let i = 7; i < P.length; i++) col[i] = L.cols[Math.floor(r() * 7)];
    L.sol = P.map((c, i) => ({ at: c, k: col[i] })); L.pieces = P.map((c, i) => ({ c: norm(c.map(j => cells[j])), k: col[i], own: i }));
    if (L.use.includes('nut')) pickN(L.pieces, Math.ceil(P.length * .4), r).forEach(q => { q.nut = 1; });
    if (L.use.includes('spare')) { const sh = SHAPES[2 + Math.floor(r() * 8)]; L.pieces.push({ c: norm(sh), k: L.cols[Math.floor(r() * 7)], own: -1, spare: 1 }); }
    for (const q of L.pieces) if (!q.nut) for (let k = 1 + Math.floor(r() * 5); k--;) q.c = turn(q.c); L.pieces = pickN(L.pieces, 99, r);
    L.marks = {}; if (L.use.includes('mark')) pickN(L.sol, Math.max(2, Math.ceil(P.length * .5)), r).forEach(q => { L.marks[q.at[Math.floor(r() * q.at.length)]] = q.k; });
    return L;
  }
  const F = L_NEW.slice(1), u = f => L.use.includes(f), it = (a, b) => Math.round(a + (b - a) * (w * .75 + r() * .25));
  if (ch) L.use = ch <= 6 ? (p < 5 ? [F[ch - 1]] : [F[ch - 1], ...(ch > 1 && r() < .55 ? [F[Math.floor(r() * (ch - 1))]] : [])]) : pickN(F, 1 + (r() < .75 ? 1 : 0) + (w > .6 && r() < .6 ? 1 : 0), r); if (ch && ch <= 6 && p === 0) L.news = NEWS[F[ch - 1]];
  const s = new Set(cells.map((_, i) => i)); if (u('cut')) { const out = cells.map((c, i) => i).filter(i => dist(cells[i]) === R), g = 1 + Math.floor(r() * 5); for (let k = 0; k < 9 && s.size > 47; k++) { const o = orbit(out[Math.floor(r() * out.length)], g); if (s.size - o.length > 40) o.forEach(i => s.delete(i)); } } L.mask = s;
  const free = pickN([...s], 99, r), mid = free.filter(i => dist(cells[i]) < 4); L.honey = {}; L.resin = {}; L.flies = 0;
  if (u('honey')) { const k = it(4, 11); free.slice(0, k).forEach(i => { L.honey[i] = 1; }); L.goals.push({ t: 'honey', n: k }); }
  if (u('resin')) { const k = it(3, 8); mid.slice(-k).forEach(i => { L.resin[i] = w > .5 && r() < .4 ? 2 : 1; }); L.goals.push({ t: 'resin', n: k }); }
  if (u('fly')) { L.flies = it(1, 3); L.goals.push({ t: 'fly', n: it(3, 9) }); }
  if (u('nut')) L.nut = .25 + w * .25; if (u('wasp')) L.wasp = 4; L.big = .3 + w * .4;
  if (L.goals.length < 2) { const q = n < 3 ? 0 : r(); if (q < .45) L.goals.push({ t: 'line', n: L.goals.length ? it(3, 8) : n < 3 ? 2 + n : it(4, 13) }); else if (q < .8) { const k = L.goals.length ? 1 : 1 + (r() < .6 ? 1 : 0); for (let i = 0; i < k; i++) L.goals.push({ t: 'col', c: L.cols[i], n: it(5, 15) }); } else L.goals.push({ t: 'two', n: it(1, 3) }); }
  if (L.goals.length < 3 && w > .6 && r() < .3 && !L.goals.some(g => g.t === 'two')) L.goals.push({ t: 'two', n: 1 + Math.floor(r() * 2) });
  return L;
}
const endless = () => ({ endless: 1, n: 0, ch: 0, w: 0, seed: Math.floor(Math.random() * 1e9), use: [], goals: [], moves: Infinity, cols: [0, 1, 2, 3, 4, 5, 6], mask: new Set(cells.map((_, i) => i)), honey: {}, resin: {}, flies: 0 });
class Pane { // a window where full lines clear
  constructor(L) {
    Object.assign(this, { L, moves: L.moves, score: 0, combo: 0, ids: 1, used: 0, swap: 1, r: rng(L.seed), r2: rng(L.seed + 9), goals: L.goals.map(g => ({ ...g, all: g.n })), honey: { ...L.honey }, flies: [] }); this.g = cells.map((_, i) => L.resin[i] ? { k: -1, hp: L.resin[i], id: -1 - i } : null); this.ok = cells.map((_, i) => L.mask.has(i));
    this.lines = []; for (const f of [([, r]) => r, ([q]) => q, ([q, r]) => q + r]) for (let k = -R; k <= R; k++) { const l = cells.map((_, i) => i).filter(i => this.ok[i] && f(cells[i]) === k); if (l.length > 2) this.lines.push(l); }
    for (let i = 0; i < L.flies; i++) this.fly(-1); this.tray = [0, 1, 2].map(() => this.make());
  }
  make() { const r = this.r, big = this.L.endless ? Math.min(.8, .35 + this.score / 4000) : this.L.big, i = r() < big ? 5 + Math.floor(r() * 5) : r() < .12 ? 0 : 1 + Math.floor(r() * 4); let c = SHAPES[i]; for (let k = Math.floor(r() * 6); k--;) c = turn(c); return { c, k: this.L.cols[Math.floor(r() * this.L.cols.length)], nut: r() < (this.L.nut || 0) ? 1 : 0 }; }
  fly(old) { const f = cells.map((_, i) => i).filter(i => this.ok[i] && !this.g[i] && !this.flies.includes(i) && i !== old); if (f.length) this.flies.push(f[Math.floor(this.r2() * f.length)]); }
  spot(c, q, r) { const o = []; for (const [a, b] of c) { const i = at(q + a, r + b); if (i < 0 || !this.ok[i] || this.g[i]) return null; o.push(i); } return o; }
  fitsAny(p) { let c = p.c; for (let k = 0; k < (p.nut ? 1 : 6); k++) { for (const [q, r] of cells) if (this.spot(c, q, r)) return true; c = turn(c); } return false; }
  full(extra) { return this.lines.filter(l => l.every(i => this.g[i] || extra?.includes(i))); }
  goal(t, n, c) { for (const g of this.goals) if (g.t === t && (c === undefined || g.c === c)) g.n = Math.max(0, g.n - n); }
  get won() { return this.goals.length > 0 && this.goals.every(g => !g.n); }
  put(slot, q, r) {
    const p = this.tray[slot], o = this.spot(p.c, q, r), id = this.ids++, out = { at: o, cl: [], broke: [], got: [], caught: [], wax: -1, pts: p.c.length, lines: 0 }; o.forEach(i => { this.g[i] = { k: p.k, hp: 1, id }; }); this.tray[slot] = null; this.used++; this.moves--;
    out.caught = this.flies.filter(f => o.includes(f)); this.flies = this.flies.filter(f => !o.includes(f)); this.goal('fly', out.caught.length);
    const F = this.full(), S = [...new Set(F.flat())]; out.lines = F.length;
    if (F.length) { this.combo++; out.pts += S.length * 10 * F.length * this.combo; for (const i of S) { const x = this.g[i]; if (x.k === -1 && --x.hp > 0) { out.broke.push(i); continue; } if (x.k === -1) this.goal('resin', 1); else this.goal('col', 1, x.k); if (this.honey[i]) { delete this.honey[i]; this.goal('honey', 1); out.got.push(i); } out.cl.push([i, x.k]); this.g[i] = null; } this.goal('line', F.length); if (F.length > 1) this.goal('two', 1); } else this.combo = 0;
    this.score += out.pts; const L = this.L; if (L.wasp && this.used % L.wasp === 0) { const f = cells.map((_, i) => i).filter(i => this.ok[i] && !this.g[i] && !this.flies.includes(i)); if (f.length > 12) { out.wax = f[Math.floor(this.r2() * f.length)]; this.g[out.wax] = { k: -2, hp: 1, id: this.ids++ }; } }
    if (L.flies) { const old = this.flies; this.flies = []; const need = this.goals.find(g => g.t === 'fly').n, n = Math.min(L.flies, need); for (let i = 0; i < n; i++) this.fly(old[i]); }
    if (this.tray.every(p => !p)) this.tray = [0, 1, 2].map(() => this.make()); return out;
  }
  get stuck() { return !this.tray.some(p => p && this.fitsAny(p)); }
  change() { this.swap--; this.tray = [0, 1, 2].map(() => this.make()); }
}
return { COUNT, PER, R, cells, at, NB, turn, gen, Pane, endless, wave, canon, isFit, dist, set table(v) { TABLE = v; } };
})();
