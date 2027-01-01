// The cats of Kampung Paws: their bones, and the colours of their coats. The pictures are in pawpic files, drawn once and coloured here for every coat.
const CATKIT = (() => {
  const { lerp } = BG, S2 = [1, -1];
  const g1 = k => k > .5 ? 1 : 0, PLAN = {
    snow: k => ({ ...PLAN.kampung(k), leg: [.68, .92][g1(k)], len: [.70, 1.08][g1(k)], g: [.88, .98][g1(k)], tail: [.76, 1.02][g1(k)], kink: 0, tw: [.0118, .0128][g1(k)] }),
    kampung: k => ({ leg: lerp(.72, .97, k), len: lerp(.78, 1.04, k), g: lerp(1.02, .96, k), head: lerp(1.38, 1.12, k), ear: lerp(1.06, 1.05, k), earz: .0255, eye: lerp(.0136, .0122, k), eyex: .0218, eyez: .0178, muz: lerp(.72, 1, k), cheek: lerp(.92, 1, k), dome: 0, tail: lerp(.62, .82, k), kink: 1, tw: .0125, fur: lerp(.0085, .0072, k), hfur: .0040, furD: 16, plume: 1 }),
    persian: k => ({ leg: lerp(.62, .74, k), len: lerp(.76, .92, k), g: lerp(1.10, 1.16, k), head: lerp(1.42, 1.26, k), ear: lerp(.72, .66, k), earz: .0310, eye: lerp(.0142, .0134, k), eyex: .0218, eyez: .0196, muz: .10, cheek: 1.16, dome: 1, tail: lerp(.60, .80, k), kink: 0, tw: .017, fur: lerp(.022, .034, k), hfur: lerp(.009, .012, k), furD: 12.5, plume: 1.55 })
  };
  // the pictures come in two bodies, a kitten's and a grown cat's; the bones follow them
  const FIX = { kampung: { leg: .62, len: .68 }, persian: { leg: .55, len: .68 } }, plan = (br, k) => k < .5 ? { ...PLAN[br](0), ...FIX[br] } : PLAN[br](1);
  // coats, in linear light. a: fur, b: stripes, w: white parts, p: big patches
  const W = [.93, .89, .82], COAT = {
    snow: { snowy: { name: ['Cream with stripes', 'Krim berbelang'], a: [.66, .53, .39], b: [.25, .155, .092], w: [.83, .765, .675] } },
    kampung: {
      oren: { name: ['Orange tabby', 'Oren belang'], a: [.64, .235, .058], b: [.27, .066, .016], w: W },
      belang: { name: ['Brown tabby', 'Belang kelabu'], a: [.25, .18, .11], b: [.030, .022, .016], w: W },
      tompok: { name: ['Black and white', 'Tompok hitam putih'], a: [.90, .87, .80], b: [.88, .85, .78], w: [.93, .90, .84], p: [.022, .019, .018] },
      telon: { name: ['Three colours', 'Telon tiga warna'], a: [.64, .235, .058], b: [.36, .10, .026], w: W, p: [.024, .020, .018] }
    },
    persian: {
      putih: { name: ['White', 'Putih'], a: [.92, .88, .82], b: [.89, .85, .78], w: [.94, .91, .86] },
      krim: { name: ['Cream', 'Krim'], a: [.78, .52, .28], b: [.66, .38, .17], w: [.92, .84, .71] },
      kelabu: { name: ['Blue grey', 'Kelabu biru'], a: [.19, .20, .235], b: [.13, .14, .17], w: [.21, .22, .255] }
    }
  };
  // joints of the resting body
  const joints = p => { const L = p.leg, B = p.len, G = p.g, y0 = .012 + .205 * L, top = y0 + .012, J = { hips: [-.118 * B, top + .008, 0], spine: [-.030 * B, top + .014, 0], chest: [.062 * B, top + .004, 0], neck: [.128 * B, top + .030 * G, 0] }; J.head = [J.neck[0] + .036, J.neck[1] + .028, 0];
    for (const z of S2) { const n = z > 0 ? 'R' : 'L', zf = .033 * G * z, zb = .036 * G * z; J['a' + n] = [.100 * B, y0 - .004, zf]; J['b' + n] = [.100 * B - .030 * L, .012 + .128 * L, zf]; J['p' + n] = [.100 * B - .014 * L, .012 + .026 * L, zf]; J['c' + n] = [-.134 * B, y0 - .002, zb]; J['d' + n] = [-.134 * B + .044 * L, .012 + .120 * L, zb]; J['h' + n] = [-.134 * B - .030 * L, .012 + .062 * L, zb]; J['f' + n] = [-.134 * B - .012 * L, .012 + .006, zb]; }
    const t0 = [-.176 * B, top + .010]; for (let i = 0; i < 6; i++) J['t' + i] = [t0[0] - i * .042 * p.tail, t0[1] + i * .002, 0]; return J; };
  const PAR = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', t0: 'hips', t1: 't0', t2: 't1', t3: 't2', t4: 't3', t5: 't4' }; for (const n of 'RL') Object.assign(PAR, { ['a' + n]: 'chest', ['b' + n]: 'a' + n, ['p' + n]: 'b' + n, ['c' + n]: 'hips', ['d' + n]: 'c' + n, ['h' + n]: 'd' + n, ['f' + n]: 'h' + n });
  const HAVE = ['s0', 's1', 'k0', 'p0', 'k1', 'p1'], PIC = { kampung: 'k', persian: 'p', snow: 's' };
  const make = (br = 'kampung', coat = 'oren', k = 1) => { const grown = HAVE.includes(PIC[br] + 1), T3 = THREE, p = plan(br, grown ? k : 0), J = joints(p), B = {}, g = new T3.Group(); for (const b in PAR) { const o = B[b] = new T3.Object3D(), q = PAR[b], a = J[b], c = q ? J[q] : [0, 0, 0]; (q ? B[q] : g).add(o); o.position.set(a[0] - c[0], a[1] - c[1], a[2] - c[2]); } return { g, R: { B }, J, p, br, coat, k, C: COAT[br][coat], up: !grown && k > .5 ? 1 + (k - .4) * .6 : 1, pic: PIC[br] + (k < .5 || !grown ? 0 : 1) }; };
  return { make, COAT, plan, PIC };
})();
