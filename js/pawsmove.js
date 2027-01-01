// How the cats move. A pose is a few numbers: where the hips and the chest are, how the back bends, where each paw stands.
// The legs are then solved like real legs, so any pose can melt into any other without a jump.
const CATMOVE = (T3, cat) => {
  const { lerp, clamp } = BG, { R, J, p, br } = cat, B = R.B, L = p.leg, per = br === 'persian', S = [['R', 1], ['L', -1]], PI = Math.PI, ez = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  const FT = {}; for (const [n] of S) { FT['p' + n] = J['p' + n]; FT['f' + n] = J['f' + n]; }
  const g0 = J.pR[1], h0 = J.hips[1], fx = J.pR[0], bx = J.fR[0], foot = J.fR[1];
  // hx,hy,ha: hips. sa,ca: bend of the back at two places. na, hp, hy2, hr: neck lift, head pitch, turn, roll. t: tail root lift, tc: tail curl, ts: tail side
  // F, H: front and hind paws [x forward, y up, z out, paw angle]; roll: lying on the side
  const base = () => ({ hx: 0, hy: 0, ha: 0, sa: 0, ca: 0, na: 0, hp: 0, hy2: 0, hr: 0, t: .5, tc: .3, ts: 0, roll: 0, tw: 0, FR: [0, 0, 0, 0], FL: [0, 0, 0, 0], HR: [0, 0, 0, 0], HL: [0, 0, 0, 0], ho: 0, sp: 0, cr: 0, lash: 0, quiver: 0, pant: 0, wag: 0 });
  const u = L * .2, lo = -h0 + .05 * p.g, P = {
    stand: { t: .35, tc: .25 },
    alert: { t: .9, tc: .35, na: .18, hp: -.05 },
    sit: { hx: .006, hy: -h0 + .078 * p.g, ha: per ? .56 : .80, sa: .0, ca: .06, na: -.52, hp: -.36, t: -1.32, tc: .55, ts: 1.1, FR: [-.050, 0, -.010, 0], FL: [-.050, 0, -.010, 0], HR: [.105, 0, .02, 0], HL: [.105, 0, .02, 0], ho: 1 },
    loaf: { hx: .01, hy: -h0 + .072 * p.g, ha: .02, sa: .10, ca: -.08, na: -.02, hp: -.02, t: -.42, tc: .75, ts: 1.4, FR: [.020, .010, -.010, 1.4], FL: [.020, .010, -.010, 1.4], HR: [.095, 0, .02, 0], HL: [.095, 0, .02, 0], ho: 1 },
    lie: { hx: 0, hy: -h0 + .068 * p.g, ha: .0, sa: .04, ca: .12, na: .10, hp: -.18, t: -.34, tc: .5, ts: 1.1, roll: -.42, FR: [.085, .0, .0, .1], FL: [.070, .0, .0, .1], HR: [.105, .0, .03, 0], HL: [.105, .0, .03, 0], ho: 1 },
    side: { hx: 0, hy: -h0 + .050 * p.g, ha: .0, sa: -.05, ca: -.02, na: -.32, hp: -.10, t: -.1, tc: .4, ts: .3, roll: -1.42, FR: [.060, lo + .020, 0, .5], FL: [.030, lo + .035, 0, .4], HR: [.060, lo + .020, 0, .2], HL: [.030, lo + .030, 0, .2], ho: .1 },
    curl: { hx: .02, hy: -h0 + .060 * p.g, ha: .02, sa: -.10, ca: -.13, na: -.12, hp: -.28, hy2: .55, hr: -.10, t: -.12, tc: .65, ts: -1.9, roll: -.85, tw: 1.38, FR: [-.02, lo + .055, 0, .9], FL: [-.01, lo + .06, 0, .9], HR: [.120, lo + .045, .0, 0], HL: [.130, lo + .055, .0, 0], ho: .8 },
    eat: { hx: -.01, hy: -.030 * L, ha: -.02, sa: -.10, ca: -.36, na: -1.02, hp: .02, t: -.55, tc: .3, FR: [-.02, 0, .006, 0], FL: [.0, 0, .006, 0], HR: [.02, 0, 0, 0], HL: [.03, 0, 0, 0] },
    crouch: { hx: -.012, hy: -.085 * L, ha: .06, sa: -.06, ca: -.10, na: -.16, hp: .12, t: -.35, tc: .15, FR: [.030, 0, .004, 0], FL: [.012, 0, .004, 0], HR: [.030, 0, .006, 0], HL: [.045, 0, .006, 0] },
    stretch: { hx: -.045, hy: .006, ha: -.40, sa: -.34, ca: .06, na: .62, hp: -.12, t: 1.25, tc: .4, FR: [.085, 0, .004, -.1], FL: [.100, 0, .004, -.1], HR: [-.020, 0, 0, 0], HL: [-.030, 0, 0, 0] },
    lick: { hx: .012, hy: -h0 + .078 * p.g, ha: per ? .56 : .80, sa: -.06, ca: .02, na: -.62, hp: -.62, hy2: .35, hr: -.10, t: -1.45, tc: .55, ts: .9, FR: [.010, .150 * L, -.020, 1.5], FL: [-.048, 0, -.004, 0], HR: [.105, 0, .02, 0], HL: [.105, 0, .02, 0], ho: 1 },
    paw: { hx: .012, hy: -h0 + .078 * p.g, ha: per ? .60 : .84, sa: -.02, ca: .10, na: -.40, hp: -.30, t: -1.45, tc: .55, ts: .9, FR: [.075, .125 * L, .0, .35], FL: [-.050, 0, -.012, 0], HR: [.105, 0, .02, 0], HL: [.105, 0, .02, 0], ho: 1 },
    beg: { hx: .0, hy: -h0 + .086 * p.g, ha: 1.26, sa: .06, ca: .10, na: -.70, hp: -.42, t: -1.6, tc: .5, ts: .5, FR: [.015, .200 * L, -.008, 1.8], FL: [.015, .195 * L, -.008, 1.8], HR: [.105, 0, .02, 0], HL: [.105, 0, .02, 0], ho: 1 },
    sick: { hx: .0, hy: -h0 + .070 * p.g, ha: .02, sa: -.02, ca: -.12, na: -.50, hp: -.16, t: -.45, tc: .6, ts: 1.2, FR: [.070, 0, .0, 0], FL: [.060, 0, .0, 0], HR: [.105, 0, .02, 0], HL: [.105, 0, .02, 0], ho: 1 },
    belly: { hx: 0, hy: -h0 + .056 * p.g, ha: 0, sa: .04, ca: .05, na: -.40, hp: -.25, hr: .4, t: -.2, tc: .5, ts: .5, roll: -2.45, FR: [.0, lo + .075, .02, 1.3], FL: [.01, lo + .085, .02, 1.3], HR: [.05, lo + .075, .03, .4], HL: [.04, lo + .085, .03, .4], ho: .3 }
  }; for (const k in P) P[k] = Object.assign(base(), P[k]);
  const mixP = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t); return o; };
  // two bones reach for a point; bend: 1 knee forward, -1 elbow back
  const reach = (A, l1, l2, T, bend) => { let d = len(A, T), m = l1 + l2; const a0 = ang(A, T); d = clamp(d, Math.abs(l1 - l2) + .002, m * .999); const k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); const a = a0 + bend * k, E = [A[0] + Math.cos(a) * l1, A[1] + Math.sin(a) * l1]; return [a, ang(E, [A[0] + Math.cos(a0) * d, A[1] + Math.sin(a0) * d])]; };
  const r0 = {}; for (const [n] of S) { r0['a' + n] = [ang(J['a' + n], J['b' + n]), len(J['a' + n], J['b' + n])]; r0['b' + n] = [ang(J['b' + n], J['p' + n]), len(J['b' + n], J['p' + n])]; r0['c' + n] = [ang(J['c' + n], J['d' + n]), len(J['c' + n], J['d' + n])]; r0['d' + n] = [ang(J['d' + n], J['h' + n]), len(J['d' + n], J['h' + n])]; r0['h' + n] = [ang(J['h' + n], J['f' + n]), len(J['h' + n], J['f' + n])]; }
  const relS = sub(J.spine, J.hips), relC = sub(J.chest, J.spine), kA = L * .205; let t = Math.random() * 9, ph = 0, br0 = 0, gaitW = 0, gallop = 0, tailV = 0, tailA = 0;
  const apply = q0 => { const sr = Math.sin(q0.roll), cr = Math.cos(q0.roll), q = { ...q0, sa: q0.sa + q0.tw * .5 * sr, ca: q0.ca + q0.tw * .6 * sr, na: q0.na + q0.tw * .3 * sr }; q.tw *= cr;
    // body
    const H = [J.hips[0] + q.hx, J.hips[1] + q.hy], sA = q.ha + q.sa, cA = sA + q.ca, sp = rot(relS, q.ha), SP = [H[0] + sp[0], H[1] + sp[1]], cp = rot(relC, sA), CP = [SP[0] + cp[0], SP[1] + cp[1]];
    B.hips.position.set(H[0], H[1], 0); B.hips.rotation.set(q.roll, q.tw * -.4, q.ha, 'XYZ'); B.spine.rotation.set(0, -q.tw * .5, q.sa, 'XYZ'); B.chest.rotation.set(q.cr || 0, -q.tw * .6, q.ca, 'XYZ'); const br1 = 1 + .018 * Math.sin(br0) * (1 + (q.pant || 0) * 2); B.spine.scale.set(1, br1, 1 + (br1 - 1) * 1.6);
    B.neck.rotation.set(q.hr * .35, -q.hy2 * .45 - q.tw * .3, q.na - .0, 'YXZ'); const lvl = -(cA + q.na) * (1 - Math.min(1, Math.abs(q.roll) * .7)); B.head.rotation.set(q.hr * .65, -q.hy2 * .55 - q.tw * .3, q.hp + lvl * .0 - 0, 'YXZ');
    // paws: given in the cat's own standing space, so they stay on the floor whatever the back does. When it rolls over, the legs go with the body
    for (const [n, z] of S) {
      const f = q['F' + n], h = q['H' + n]; let A = [CP[0], CP[1]], o = rot(sub(J['a' + n], J.chest), cA); A = [A[0] + o[0], A[1] + o[1]]; const T = [fx + f[0], g0 + f[1]], [a, b] = reach(A, r0['a' + n][1], r0['b' + n][1], T, -1); B['a' + n].rotation.set(-z * f[2] * 5, 0, a - r0['a' + n][0] - cA, 'XYZ'); B['b' + n].rotation.set(0, 0, b - r0['b' + n][0] - (a - r0['a' + n][0])); B['p' + n].rotation.set(0, 0, -(b - r0['b' + n][0]) - f[3]);
      let C = rot(sub(J['c' + n], J.hips), q.ha); C = [H[0] + C[0], H[1] + C[1]]; const toe = [bx + h[0], foot + h[1]], lh = r0['h' + n][1], ma = lerp(r0['h' + n][0] + PI, PI - .06, q.ho) - h[3] * .9; const hk = [toe[0] + Math.cos(ma) * lh, toe[1] + Math.sin(ma) * lh], [c, d] = reach(C, r0['c' + n][1], r0['d' + n][1], hk, 1); B['c' + n].position.z = J['c' + n][2] + z * .020 * p.g * Math.min(1, q.ho); B['c' + n].rotation.set(-z * h[2] * 6, 0, c - r0['c' + n][0] - q.ha, 'XYZ'); B['d' + n].rotation.set(0, 0, d - r0['d' + n][0] - (c - r0['c' + n][0])); const mw = ma - PI; B['h' + n].rotation.set(0, 0, mw - r0['h' + n][0] - (d - r0['d' + n][0])); B['f' + n].rotation.set(0, 0, -(mw - r0['h' + n][0]) - h[3] * .4);
    }
    // the tail follows late, like a rope with a will of its own
    for (let i = 0; i < 6; i++) { const w = i / 5, s = Math.sin(t * 1.9 - i * .7) * .05 + Math.sin(t * .63 - i * .5) * .08; B['t' + i].rotation.set(0, q.ts * (.10 + .16 * w) + tailA * .16 + s * (1 + (q.lash || 0) * 5) + (q.lash || 0) * .34 * Math.sin(t * 7 - i * .8), i ? -q.tc * .22 * (i < 3 ? 1 : 1.25) * (q.t < 0 ? -1.0 : 1) + (q.quiver || 0) * .05 * Math.sin(t * 46 + i) : -q.t * .95 - q.ha * (q.ho > .4 ? .0 : .5), 'YXZ'); }
  };
  // one paw of a step: c 0..1 through the cycle, st: part on the ground
  const step = (c, st, l, h) => { c -= Math.floor(c); if (c < st) return [lerp(l, -l, c / st), 0, 0, 0]; const k = (c - st) / (1 - st), e = ez(k); return [lerp(-l, l, e), Math.sin(k * PI) * h, 0, Math.sin(k * PI) * .9 - (k > .8 ? .2 : 0)]; };
  let cur = mixP(P.stand, P.stand, 0), from = cur, to = 'stand', tt = 1, td = .5; const me = {
    P, pose: 'stand', get moving() { return gaitW > .05; }, get cur() { return cur; },
    go(k, d) { if (!P[k] || k === to) return; from = cur; to = me.pose = k; tt = 0; td = d ?? .55; },
    // v: metres a second at grown-up size, turn: how fast it turns. o: small things laid over the pose
    tick(dt, v = 0, o = {}) {
      t += dt; br0 += dt * (o.breath || 2.2); tt = Math.min(1, tt + dt / td); let q = mixP(from, P[to], ez(tt)); const want = clamp(v / .12, 0, 1); gaitW += (want - gaitW) * Math.min(1, dt * 7); const run = clamp((v - .85) / .7, 0, 1); gallop += (run - gallop) * Math.min(1, dt * 5); tailA += ((o.turn || 0) - tailA) * Math.min(1, dt * 3);
      if (gaitW > .002) { const st = lerp(.66, .36, gallop), l = kA * lerp(clamp(.30 + v * .42, .30, .62), .82, gallop) * (per ? .82 : 1), f = v > 0 ? v / (2 * l / st) : .4; ph += dt * f; const h = lerp(.030, .062, gallop) * L, w = P.stand, g = mixP(w, w, 0), OFF = [[0, .5, .75, .25], [.5, .62, .0, .12]]; const c = i => ph + lerp(OFF[0][i], OFF[1][i], gallop); g.FR = step(c(0), st, l, h); g.FL = step(c(1), st, l, h); g.HR = step(c(2), st, l, h); g.HL = step(c(3), st, l, h); const s2 = Math.sin(ph * 4 * PI), s1 = Math.sin(ph * 2 * PI); for (const k of ['FR', 'FL', 'HR', 'HL']) g[k][2] = -.004 * (1 - gallop);
        g.hy = s2 * .0025 * L * (1 - gallop) - .010 * L + gallop * (.018 * s1 - .02) * L; g.ha = s1 * .015 * (1 - gallop) + gallop * .20 * Math.sin(ph * 2 * PI + 1.2); g.sa = gallop * (.02 - .26 * Math.sin(ph * 2 * PI + .6)); g.ca = -g.sa * .7 - s2 * .012; g.na = -.10 + gallop * .1 + .02 * s2 - (g.ha + g.sa + g.ca) * .7; g.hp = .06; g.t = per ? .15 : .55 - gallop * .4; g.tc = .4; g.cr = s1 * .05 * (1 - gallop); g.tw = 0; g.wag = s1; if (o.low) { g.hy -= .075 * L * o.low; g.na -= .25 * o.low; g.t -= .8 * o.low; } if (per) g.cr *= 1.7; if (o.limp) g.FL[1] = 0; q = mixP(q, { ...q, ...g }, gaitW); }
      for (const k in o.add || {}) q[k] = Array.isArray(q[k]) ? q[k].map((v, i) => v + o.add[k][i]) : (q[k] || 0) + o.add[k]; q.lash = o.lash || 0; q.quiver = o.quiver || 0; q.pant = o.pant || 0; cur = q; apply(q);
    } };
  return me;
};
