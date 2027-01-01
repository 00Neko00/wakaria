// Reefwake's own sounds, all made by code: the gulp when you eat, and the tide that rises when you grow.
const TIDE = {
  // k: how many times you have grown, n: how many times you can grow
  grow(api, k, n) {
    const { tone, noise } = api, big = k >= n, hz = m => 440 * 2 ** ((m - 69) / 12), root = [57, 55, 52, 50, 48, 45][Math.min(5, Math.round(k / n * 5))], hit = .38, len = 1.1 + k * .22 + (big ? .9 : 0);
    api.duck(hit + len);
    // 1. the deep swell rolls in
    for (const [d, v] of [[0, .085], [7, .055], [12.08, .05]]) tone(hz(root + d - 5), hit + .5, { type: 'sawtooth', v, to: hz(root + d), rise: hit, cut: 180, cutTo: 1500 });
    noise(hit + .45, { v: .1, f: 260, to: 2600, type: 'bandpass', rise: hit });
    // 2. it breaks: a soft thump and a warm chord, with more voices each time
    const wave = (at, m, l, v) => { tone(190, .42, { v: .3 * v, to: 52, at }); tone(320, .16, { type: 'triangle', v: .16 * v, to: 110, at }); noise(.5, { v: .16 * v, f: 1500, to: 140, at }); [0, 7, 12, 16, 19, 24, 26].slice(0, 3 + Math.min(4, k)).forEach((d, i) => { tone(hz(m + d), l, { type: 'triangle', v: .085 * v, at: at + i * .012, rise: .03 }); tone(hz(m + d + .09), l * .9, { v: .05 * v, at: at + i * .012, rise: .05 }); }); };
    wave(hit, root, len, 1);
    // 3. shell chimes climb
    const chime = (m, at, v) => { const f = hz(m); tone(f, .9, { v, at }); tone(f * 2.76, .32, { v: v * .28, at }); tone(f * 5.4, .12, { v: v * .1, at }); };
    [12, 19, 16, 24, 28, 31, 36].slice(0, 3 + Math.min(4, k)).forEach((d, i) => chime(root + 12 + d, hit + .06 + i * .1, .085));
    let t = hit + .2 + (3 + Math.min(4, k)) * .1;
    // the last time, a second and third wave carry it higher
    if (big) { wave(hit + .85, root + 5, 1.2, .85); [17, 24, 29].forEach((d, i) => chime(root + 12 + d, hit + .9 + i * .1, .07)); wave(hit + 1.6, root, 2, 1.1); [12, 19, 24, 28, 31, 36].forEach((d, i) => chime(root + 12 + d, hit + 1.65 + i * .07, .075)); t = hit + 2.2; }
    // 4. the shoal answers in small quick notes
    const up = [0, 4, 7, 9, 12, 16]; for (let i = 0; i < 3 + k * 2; i++) { const f = hz(root + 36 + up[(i * 2 + k) % 6]); tone(f, .07, { type: 'triangle', v: .04, to: f * 1.12, at: t + i * .075 + (i % 3) * .02 }); }
  },
  // size: 0 newly hatched to 1 fully grown; run: how many bites in a row
  gulp(api, size, run) {
    const { tone, noise } = api, b = 430 * Math.pow(.36, size) * 2 ** ([0, 2, 4, 7, 9, 12][Math.min(5, run)] / 24), l = .055 + size * .05;
    tone(b * 1.5, l, { type: 'triangle', v: .12 + size * .05, to: b * .6 }); tone(b * .75, l * 1.3, { v: .17 + size * .06, to: b * 1.55, at: l * .8, rise: .012 }); noise(l, { v: .035 + size * .06, f: 900 - size * 400, to: 260 });
  }
};
