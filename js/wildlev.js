// Wildspring levels made by rules: 1000 for Easy, Normal and Hard. A test player won every one of them; WILDSEED keeps the seed it won with.
var WILDLV = (() => {
  const { rng, clamp } = BG, TOTAL = 1000;
  const post = (m, x, y, h, w = .24) => [m, x, y, w, h], beam = (m, x, y, w, h = .22) => [m, x, y, w, h], C = (x, y, k = 'd') => ['C', x, y, 1.3, 1.12, k], H = (x, top, len, k = 'd') => ['H', x, top, 1.3, 1.12, k, len], R = (x, y, w, h) => ['S', x, y, w, h];
  const stand = (m, x, y, w, h) => [post(m, x - w / 2 + .14, y, h), post(m, x + w / 2 - .14, y, h), beam(m, x, y + h, w + .1)];
  // the first six levels were made by hand
  const HAND = [
    { a: 'ppp', par: 1, b: [post('B', .4, 0, 1.7), post('B', .85, 0, 1.5), C(2.4, 0), post('T', 3.9, 0, 1.4)] },
    { a: 'pps', par: 2, b: [...stand('B', 1.7, 0, 1.8, 1.5), C(1.7, 1.72, 't'), R(4.4, 0, 1.7, .9), C(4.4, .9)] },
    { a: 'ssp', par: 2, b: [R(.2, 0, .8, 1.7), H(2.0, 5.0, 1.15), post('B', 3.2, 0, 1.4), C(4.4, 0, 't')] },
    { a: 'ffp', par: 2, b: [R(1.4, 0, .8, 3.0), C(2.8, 0), ...stand('B', 4.75, 0, 1.7, 1.3), C(4.75, 1.52, 't')] },
    { a: 'bbs', par: 2, b: [post('T', .3, 0, 2.0, .3), post('T', .8, 0, 2.0, .3), beam('T', .55, 2.0, 1.1, .26), C(2.0, 0), post('T', 3.1, 0, 1.7, .3), ...stand('T', 4.65, 0, 1.8, 1.45), C(4.65, 0, 't')] },
    { a: 'pfsb', par: 3, b: [['M', -.2, 0, .8, .7], ['M', -.2, .7, .6, .55], ...stand('B', 1.4, 0, 1.8, 1.45), C(1.4, 0, 't'), C(1.4, 1.67), H(3.15, 5.1, 1.1, 't'), R(4.85, 0, 1.5, 1.5), C(4.85, 1.5), post('T', 3.2, 0, 1.5, .3)] }
  ];
  // new things, and the Easy level where each one starts (sooner on Normal and Hard)
  const NEW = [['drum', 8], ['shroom', 13], ['branch', 20], ['iron', 30], ['ball', 42], ['wind', 58], ['swing', 76], ['nut', 98], ['roof', 125], ['rain', 160], ['sway', 200], ['tower', 250], ['moon', 310], ['twin', 380], ['mist', 460], ['gale', 560], ['fort', 680], ['dusk', 800]];
  const SPEED = [1, 1.6, 2.6], at = (k, di) => { const n = NEW.find(v => v[0] === k)[1]; return di === 0 ? n - 1 : Math.max(0, Math.round((n - 6) / SPEED[di])); };
  const WORD = {
    drum: ['Mud drums: they break fast.', 'Tong tanah liat: cepat pecah.'], shroom: ['Bouncy mushroom! Jump on it.', 'Cendawan melantun! Lompat di atasnya.'], branch: ['Some cages sit on a branch.', 'Ada sangkar di atas dahan.'], iron: ['Iron cage: hit it hard, or let the squirrel chew.', 'Sangkar besi: langgar kuat, atau biar tupai gigit.'], ball: ['Round stone: push it and it rolls.', 'Batu bulat: tolak dan ia bergolek.'],
    wind: ['Wind today. Watch the white dots.', 'Hari ini berangin. Tengok titik putih.'], swing: ['A swing on two ropes. Cut one!', 'Buaian dengan dua tali. Potong satu!'], nut: ['Coconuts on a rope. Drop them!', 'Kelapa di tali. Jatuhkan!'], roof: ['Under a roof. Come from above.', 'Di bawah bumbung. Serang dari atas.'], rain: ['Rain! Everything is slippery.', 'Hujan! Semua licin.'], sway: ['The cage swings. Wait for it.', 'Sangkar berayun. Tunggu masanya.'],
    tower: ['A tall tower. Break the legs.', 'Menara tinggi. Patahkan tiangnya.'], moon: ['Night in the forest.', 'Malam di hutan.'], twin: ['Two cages, one swing.', 'Dua sangkar, satu buaian.'], mist: ['Morning mist.', 'Kabus pagi.'], gale: ['Strong wind! Aim into it.', 'Angin kuat! Sasar lawan angin.'], fort: ['A trappers\' fort.', 'Kubu pemburu.'], dusk: ['The sun goes down.', 'Matahari terbenam.']
  };
  const PLACE = [['The clearing', 'Kawasan lapang'], ['Fern path', 'Denai paku-pakis'], ['Bamboo gate', 'Pintu buluh'], ['Mushroom hollow', 'Lembah cendawan'], ['Windy ridge', 'Permatang berangin'], ['Coconut grove', 'Dusun kelapa'], ['Rain valley', 'Lembah hujan'], ['Old camp', 'Kem lama'], ['Tall trees', 'Pokok tinggi'], ['Moon forest', 'Hutan bulan'], ['Rope bridge', 'Jambatan tali'], ['Misty swamp', 'Paya berkabus'], ['Stone garden', 'Taman batu'], ['Fig tree', 'Pokok ara'], ['Storm hill', 'Bukit ribut'], ['River bend', 'Selekoh sungai'], ['Trappers\' road', 'Jalan pemburu'], ['Iron camp', 'Kem besi'], ['Sunset cliff', 'Tebing senja'], ['The last fort', 'Kubu terakhir']];

  function make(di, num, seed) {
    const r = rng(seed * 7919 + num * 131 + di * 50021 + 17), pick = a => a[Math.floor(r() * a.length)], f = (a, b) => Math.round((a + (b - a) * r()) * 100) / 100, has = k => num >= at(k, di), fresh = NEW.find(v => at(v[0], di) === num)?.[0];
    const c = clamp([.10, .20, .32][di] + Math.pow(num / 999, .7) * [.60, .68, .68][di] + (num % 50 === 49 ? .1 : 0) - (num % 10 === 0 ? .06 : 0), 0, 1), kd = () => r() < .5 ? 'd' : 't';
    const wood = () => r() < .15 + c * .7 ? 'T' : 'B', tk = m => m === 'T' ? f(.24, .24 + c * .1) : .24, b = [], need = [], cage = (x, y) => { const q = C(x, y, kd()); if (has('iron') && r() < .1 + c * .35 || fresh === 'iron' && !b.some(v => v[7])) q[7] = 1; b.push(q); };
    const SEG = {
      ground: { w: 1.55, f(x, w) { let e = x; const m = wood(), n = w > 2 ? 1 + (r() < c ? 1 : 0) : 0; for (let i = 0; i < n; i++) { b.push(post(m, e + .15, 0, f(1.2, 1.5 + c * .6), tk(m))); e += .42; } cage(e + .75, 0); need.push('p'); return e + 1.5 - x; } },
      table: { w: 2, f(x) { const m = wood(), h = f(1.2, 1.7); b.push(...stand(m, x + .98, 0, 1.8, h)); cage(x + .98, h + .22); if (r() < c * .8 && h > 1.18) cage(x + .98, 0); need.push('p'); return 2; } },
      rock: { w: 1.75, f(x) { const h = f(.6, 1.2 + c * 1.1); b.push(R(x + .88, 0, 1.6, h)); cage(x + .88, h); need.push(h > 1.6 ? 's' : 'p'); return 1.75; } },
      wall: { w: 2.3, f(x) { const h = f(1.5, 2.1 + c * 1.1); b.push(R(x + .38, 0, .7, h)); cage(x + 1.55, 0); need.push(r() < .6 ? 'f' : 'p'); return 2.3; } },
      hang: { w: 1.6, f(x) { const q = H(x + .8, f(4.6, 5.2), f(.8, 1.7), kd()); if (has('sway') && r() < .5 || fresh === 'sway') q[8] = f(1.6, 2.6); b.push(q); need.push('s'); if (r() < c) { const m = wood(); b.push(post(m, x + .8, 0, f(1, 1.5), tk(m))); } return 1.6; } },
      drums: { need: 'drum', w: 1.7, f(x) { b.push(['M', x + .43, 0, .72, .7], ['M', x + 1.17, 0, .72, .7]); if (r() < c * .6) { b.push(['M', x + .8, .7, 1.2, .5]); cage(x + .8, 1.2); } else cage(x + .8, .7); need.push('p'); return 1.7; } },
      shield: { need: 'drum', w: 2.4, f(x) { const n = 1 + (r() < .3 + c ? 1 : 0); for (let i = 0; i < n; i++) b.push(['M', x + .42, i * .7, .74, .7]); cage(x + 1.6, 0); need.push('b'); return 2.4; } },
      shroom: { need: 'shroom', w: 2.9, f(x) { b.push(['J', x + .5, 0, 1.0, f(.45, .6)]); b.push(R(x + 1.3, 0, .5, f(1.2, 1.9))); cage(x + 2.3, 0); need.push(r() < .5 ? 'p' : 'f'); return 3; } },
      branch: { need: 'branch', w: 1.8, f(x) { const y = f(1.7, 2.8); b.push(['F', x + .9, y, 1.7, .26]); cage(x + .9, y + .26); if (r() < .3 + c * .5) cage(x + .9, 0); need.push(pick(['s', 'p', 'f'])); return 1.8; } },
      ball: { need: 'ball', w: 3.4, f(x) { const m = wood(), h = f(1.0, 1.5); b.push(...stand(m, x + .8, 0, 1.5, h)); b.push(['O', x + .8, h + .22, .8, .8]); cage(x + 2.55, 0); need.push('p'); return 3.4; } },
      swing: { need: 'swing', w: 2, f(x) { const tw = has('twin') && r() < .35 || fresh === 'twin', w = tw ? 2.8 : 1.8, top = f(4.7, 5.2), len = f(1.6, 2.4); b.push(['Q', x + w / 2 + .1, top, w, .2, '', len]); if (tw) { cage(x + .78, top - len); cage(x + 2.22, top - len); } else cage(x + w / 2 + .1, top - len); need.push('s'); return w + .2; }, big: 3 },
      nut: { need: 'nut', w: 1.7, f(x) { const len = f(.6, 1.3); b.push(['N', x + .8, 5, .62, .62, '', len]); if (r() < c) b.push(['M', x + .8, 1.12, .7, .4]); cage(x + .8, 0); need.push('s'); return 1.7; } },
      roof: { need: 'roof', w: 2.7, f(x) { const h = 1.34; b.push(R(x + .3, 0, .5, h), R(x + 2.2, 0, .5, h), beam(c > .5 ? 'T' : 'B', x + 1.25, h, 2.5, .24)); cage(x + 1.25, 0); need.push('b', 'p'); return 2.6; } },
      tower: { need: 'tower', w: 2.1, f(x) { const m = wood(), h = 1.35; b.push(...stand(m, x + 1, 0, 1.9, h), ...stand(wood(), x + 1, h + .22, 1.7, 1.25)); cage(x + 1, h + .22); cage(x + 1, h + 1.69); need.push('p', 'b'); return 2.1; } },
      fort: { need: 'fort', w: 3.4, f(x) { b.push(post('T', x + .2, 0, 2.2, .34), post('T', x + 3.0, 0, 2.2, .34), beam('T', x + 1.6, 2.2, 3.2, .26)); cage(x + 1.6, 0); cage(x + 1.6, 2.46); need.push('b', 'p'); return 3.3; } }
    };
    const wantC = clamp(1 + Math.floor(c * 4.8 + r()), 1, 6), nC = () => b.filter(q => q[0] === 'C' || q[0] === 'H').length; let x = f(-.5, .3), last = '';
    const first = { drum: 'drums', shroom: 'shroom', branch: 'branch', ball: 'ball', swing: 'swing', nut: 'nut', roof: 'roof', sway: 'hang', tower: 'tower', twin: 'swing', fort: 'fort', iron: 'ground' }[fresh], X1 = 5.75;
    const add = k => { const S = SEG[k], w = S.big && (has('twin')) ? S.big : S.w; if (x + w > X1) return false; const wide = k === 'ground' ? (X1 - x > 2.4 && r() < .5 + c * .5 ? 2.4 : 1.55) : w; x += S.f(x, wide) + f(.05, .35); last = k; return true; };
    if (first) { if (r() < .5) x = f(.3, 1.6); if (!add(first)) { x = 0; add(first); } }
    for (let i = 0; i < 24 && nC() < wantC; i++) { const L = Object.keys(SEG).filter(k => k !== last && (!SEG[k].need || has(SEG[k].need)) && !(k === 'tower' && c < .35)); if (x < 1 && r() < .3) x += f(.3, 1.2); add(pick(L)); if (x > 4.3) break; }
    if (!nC()) SEG.ground.f(x = 2, 2.4);
    // still room for more: put a second cage on top of one that has nothing over it
    for (let i = 0; i < 6 && nC() < wantC; i++) { const L = b.filter(q => { if (q[0] !== 'C') return false; const t = q[2] + 1.12; return t < 3.2 && !b.some(o => o !== q && Math.abs(o[1] - q[1]) < (o[3] + 1.3) / 2 + .04 && (o[0] === 'H' || o[0] === 'N' || o[0] === 'Q' ? o[2] - (o[6] || 0) - o[4] < t + 1.25 : o[2] + o[4] > t + .02)); }); if (!L.length) break; const q = pick(L); cage(q[1], Math.round((q[2] + 1.12) * 100) / 100); need.push(pick(['p', 's', 'b'])); }
    const n = nC(), spare = [2, 1, 1][di] - (di === 2 && num > 300 && r() < .5 ? 1 : 0) - (di === 1 && num > 700 && r() < .4 ? 1 : 0), cnt = clamp(Math.ceil(n * .75) + spare, 2, 5), a = []; const N = [...need]; while (a.length < cnt) { a.push(N.length ? N.splice(Math.floor(r() * N.length), 1)[0] : r() < .5 ? 'p' : pick(['s', 'f', 'b'])); }
    const skies = ['day', has('rain') && 'rain', has('moon') && 'moon', has('mist') && 'mist', has('dusk') && 'dusk'].filter(Boolean), sky = skies.includes(fresh) ? fresh : num % 50 > 34 || num % 7 === 3 ? skies[Math.floor(r() * skies.length)] : skies[Math.floor(num / 50) % skies.length];
    let wind = 0; if (fresh === 'wind') wind = .022; else if (fresh === 'gale') wind = -.05; else if (has('wind') && r() < .3) wind = (r() < .5 ? -1 : 1) * f(.015, has('gale') ? .05 : .03);
    return { a: a.join(''), b, sky, wind, news: fresh, c, n };
  }
  // l = 1000 * difficulty + level; data: "seed,par,angle,power,animal" in base 36, one per level
  const cache = {}, data = di => cache[di] ??= (window.WILDSEED?.[di] || '').split(' ').map(s => s.split(','));
  function level(di, num) {
    const d = data(di)[num] || [], seed = parseInt(d[0] || '0', 36) || 0, L = di === 0 && num < 6 ? { ...HAND[num], b: HAND[num].b.map(q => [...q]), sky: 'day', wind: 0 } : make(di, num, seed);
    L.par = +d[1] || L.par || Math.max(1, L.a.length - 1); if (d[2]) L.hint = { a: parseInt(d[2], 36) / 200 - .5, p: parseInt(d[3], 36) / 100, k: d[4] }; L.di = di; L.num = num; L.dots = [40, 27, 16][di]; return L;
  }
  const map = { per: 50, name: c => PLACE[c % 20][BG.api.loadFor('app', 'lang', 'en') === 'ms' ? 1 : 0], col: c => ['#6fae3c', '#e0a030', '#4f9fc0', '#c86f3c', '#8f7fd0'][c % 5] };
  return { TOTAL, HAND, NEW, WORD, at, make, level, map };
})();
