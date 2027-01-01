// Costumes as real shapes for the lifelike games: hats with panels, brims and stitches, and a cloak that is measured on the body it is for.
// Hats: 0,0,0 is the crown of a head with radius 1, x forward, y up. Each game gives its own light and its own material.
const WEAR3 = (() => {
  const { sin, cos, PI, min, max, abs, pow, sqrt, exp } = Math, TAU = PI * 2, clamp = (v, a, b) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lin = h => [1, 3, 5].map(i => pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), mul = (c, k) => c.map(v => v * k), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  // one sheet: f(u, v) gives a point, col(u, v) a colour, c a point (or f of the point) that lies behind the sheet
  const sheet = (m, nu, nv, f, col, c = [0, -9, 0], gloss = .3) => { const P = [], N = [], V = [], C = [], I = [], e = 2e-3; let side = 0;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, p = f(u, v), a = f(min(1, u + e), v), b = f(max(0, u - e), v), s = f(u, v + e), t = f(u, v - e), A = [0, 1, 2].map(k => a[k] - b[k]), B = [0, 1, 2].map(k => s[k] - t[k]); let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const l = Math.hypot(...n); n = l > 1e-12 ? n.map(q => q / l) : [0, 0, 0]; const o = typeof c === 'function' ? c(p) : c; side += n[0] * (p[0] - o[0]) + n[1] * (p[1] - o[1]) + n[2] * (p[2] - o[2]); P.push(...p); N.push(...n); V.push(u, v); C.push(...col(u, v, p)); }
    const k = side < 0 ? -1 : 1, w = nv + 1; for (let i = 0; i < N.length; i++) N[i] *= k; for (let i = 0; i < N.length; i += 3) if (!N[i] && !N[i + 1] && !N[i + 2]) N[i + 1] = 1;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * w + j; k > 0 ? I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1) : I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } return { m, P, N, V, C, I, gloss }; };
  // a cord along a path, for hems, piping and rims
  const cord = (m, pts, r, col, n = 7, gloss = .3) => { const M = pts.length - 1, at = u => { const x = clamp(u, 0, 1) * M, i = min(M - 1, Math.floor(x)), t = x - i; return pts[i].map((q, k) => lerp(q, pts[i + 1][k], t)); }; return sheet(m, M, n, (u, v) => { const p = at(u), a = at(u + .6 / M), b = at(u - .6 / M), d = [0, 1, 2].map(k => a[k] - b[k]), l = Math.hypot(...d) || 1, x = d.map(q => q / l), h = abs(x[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let s = [x[1] * h[2] - x[2] * h[1], x[2] * h[0] - x[0] * h[2], x[0] * h[1] - x[1] * h[0]]; const L = Math.hypot(...s) || 1; s = s.map(q => q / L); const y = [s[1] * x[2] - s[2] * x[1], s[2] * x[0] - s[0] * x[2], s[0] * x[1] - s[1] * x[0]], w = typeof r === 'function' ? r(u) : r; return p.map((q, k) => q + (s[k] * cos(v * TAU) + y[k] * sin(v * TAU)) * w); }, (u, v) => typeof col === 'function' ? col(u, v) : col, null || (p => { let b = pts[0], d = 1e9; for (const q of pts) { const e = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (e < d) { d = e; b = q; } } return b; }), gloss); };
  const ball = (m, c, r, col, gloss = .6, s = [1, 1, 1]) => sheet(m, 9, 14, (u, v) => [c[0] + sin(u * PI) * cos(v * TAU) * r * s[0], c[1] + cos(u * PI) * r * s[1], c[2] + sin(u * PI) * sin(v * TAU) * r * s[2]], () => col, c, gloss);

  // ---- hats
  const HAT = {
    // a fisherman's rain hat: six pressed panels, a band, and a brim that is long at the back and turned up in front
    rainhat(o = {}) { const Y = lin('#f2b20f'), D = lin('#b87a08'), seam = a => pow(abs(cos(a * 3)), 26), L = [];
      L.push(sheet('vinyl', 20, 72, (u, v) => { const a = v * TAU, t = u * PI / 2, r = 1.02 * pow(sin(t), .74) * (1 - .035 * seam(a) * sin(t)) + .012 * sin(a * 2 + 1) * u; return [r * cos(a) * 1.04, .95 * pow(cos(t), .8) * (1 - .02 * seam(a)) - .02, r * sin(a)]; }, (u, v) => mix(Y, D, .75 * seam(v * TAU) * ss(.05, .3, u) + .35 * ss(.9, 1, u)), [0, -1, 0], .5));
      const brim = (k, a) => { const back = pow((1 - cos(a)) / 2, 1.4), front = pow((1 + cos(a)) / 2, 2), w = .50 + .62 * back * (o.back ?? 1), R = 1.0 + w * k; return [R * cos(a) * 1.04, -.02 - k * .10 - k * k * (.30 + .42 * back) + front * (k * k * .34) + .035 * sin(a * 5 + 1) * k, R * sin(a) * (1 - .05 * back)]; };
      L.push(sheet('vinyl', 16, 84, (u, v) => brim(u, v * TAU), u => { const s = [.2, .4, .6, .8].reduce((m, q) => max(m, exp(-pow((u - q) * 42, 2))), 0); return mix(Y, D, s * .7 + .3 * (1 - ss(0, .1, u))); }, [0, -9, 0], .5));
      L.push(cord('vinyl', Array.from({ length: 73 }, (_, i) => brim(1, i / 72 * TAU)), .034, mul(Y, .8), 7, .5), cord('cloth', Array.from({ length: 61 }, (_, i) => { const a = i / 60 * TAU; return [1.05 * cos(a) * 1.04, .045, 1.05 * sin(a)]; }), .05, lin('#5a3a10'), 7, .15)); return L; }
  };
  // ---- the cloak. B: at(s, a, off) a point over the skin, s 0 neck to 1 hem, a 0 on the back to PI under the throat; k the size of the body; A(s) how far it goes round; mid(s) the middle of the body
  const cloak = (B, o) => { const k = B.k, L = [], Y = o.col, D = o.dark, W = o.trim, nA = 64, f = (s, v) => { const a = (v * 2 - 1) * B.A(s), g = pow(s, 1.15), fold = sin(a * 6 + sin(a * 2.3) * 1.1) * .6 + sin(a * 11 + 1.3) * .25; return B.at(s + g * .035 * fold * (B.fold ?? 1), a, k * (.055 + .15 * g * (B.flare ?? 1) + .085 * g * fold * (B.fold ?? 1))); };
    const shade = (s, v) => { const a = (v * 2 - 1) * B.A(s), fold = sin(a * 6 + sin(a * 2.3) * 1.1) * .6 + sin(a * 11 + 1.3) * .25, e = min(v, 1 - v) * 2 * B.A(s), st = max(exp(-pow((s - .93) * 60, 2)), exp(-pow((e - .14) * 26, 2)) * .8, o.seam ? exp(-pow(a * 22, 2)) * .8 : 0); return mix(mix(Y, D, clamp(.35 - fold * .75, 0, 1) * pow(s, .6) * .95), D, st * .8); };
    L.push(sheet(o.m, 30, nA, f, shade, p => B.mid(p), o.gloss));
    const edge = []; for (let i = 0; i <= 14; i++) edge.push(f(i / 14, 0)); for (let i = 1; i <= 64; i++) edge.push(f(1, i / 64)); for (let i = 13; i >= 0; i--) edge.push(f(i / 14, 1)); L.push(cord(o.m, edge, k * .026, W, 6, o.gloss));
    // a folded collar
    L.push(sheet(o.m, 12, nA, (u, v) => { const a = (v * 2 - 1) * B.A(0) * 1.0, t = u * 1.25 * PI, r = k * (.05 + .17 * sin(min(t, PI)) + (t > PI ? .03 * (t - PI) : 0)); return B.at(-.02 + (B.col ?? .16) * (1 - cos(t)) * .5 - .04 * sin(t), a, r); }, u => mix(W, D, .5 * ss(.8, 1, u)), p => B.mid(p), o.gloss));
    for (const v of [0, 1]) { const p = f(.10, v); L.push(ball('metal', p, k * .055, o.button || lin('#d8d2c0'), .9)); } return L; };
  const LOOK = { rainhat: { col: lin('#f0ac10'), dark: lin('#a86a06'), trim: lin('#d8960c'), m: 'vinyl', gloss: .5, seam: 1 } };
  let ready = false; // the real costumes open all together, when every one is finished
  const has = it => !!(ready && it && HAT[it.id]);
  // parts of one material become one mesh
  const merge = L => { const G = {}; for (const p of L) { const g = G[p.m + p.gloss] ??= { m: p.m, gloss: p.gloss, P: [], N: [], V: [], C: [], I: [] }, o = g.P.length / 3; for (const k of ['P', 'N', 'V', 'C']) for (const q of p[k]) g[k].push(q); for (const i of p.I) g.I.push(i + o); } return Object.values(G); };
  const place = (L, [x, y, z], r, tilt = 0) => { const c = cos(tilt), s = sin(tilt); for (const p of L) for (let i = 0; i < p.P.length; i += 3) { const a = p.P[i] * r, b = p.P[i + 1] * r; p.P[i] = x + a * c - b * s; p.P[i + 1] = y + a * s + b * c; p.P[i + 2] = z + p.P[i + 2] * r; const n = p.N[i], m = p.N[i + 1]; p.N[i] = n * c - m * s; p.N[i + 1] = n * s + m * c; } return L; };
  return { set ready(v) { ready = v; }, has, merge, place, lin, hat: (it, o) => HAT[it.id](o), cloak: (B, it) => cloak(B, LOOK[it.id]), look: it => LOOK[it.id], sheet, cord, ball };
})();
