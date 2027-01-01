// Rainwhisker: the comic at the start (how Snowy got lost) and the guide after it. All words are [English, Malay].
{
// a cat placed on the picture itself: x and y are on a field 100 wide and 75 high, s is its size there
const C = (cat, pose, x, y, s, o = {}) => ({ im: 1, cat, pose, x: (x - 50) / 112 + .5, y: (y - 37.5) / 76 + .5, s: s * .526, shade: 0, ...o }), S = (...a) => C('snowy', ...a);
const drops = [{ k: 'rain' }];
TALE('rainwhisker', {
  story: [
    { lay: '2', p: [
      { pic: 'r_home', zoom: [.5, .52, 1.06], cats: [S('sit', 48, 54.5, 1.02, { look: [.2, .3] })], cap: ['This is Snowy. Snowy is thinking about something very important.', 'Ini Snowy. Snowy sedang fikir perkara yang sangat penting.'] },
      { pic: 'r_van', zoom: [.5, .56, 1.04], cats: [S('alert', 31, 66, 1.2, { talk: 1, look: [.8, .1] })], sfx: [{ t: ['SNIFF SNIFF!', 'BAU IKAN!'], x: .34, y: .12, s: .10, col: '#ff8a5a' }], say: [{ t: ['A fish van?! It is my birthday!', 'Lori ikan?! Hari jadi saya ke?'], x: .72, y: .27, w: .42, kind: 'shout', to: [.46, .42] }], shake: 1, snd: a => { a.tone(520, .12, { type: 'triangle', v: .09, to: 820 }); a.tone(820, .2, { type: 'triangle', v: .08, at: .12, to: 1040 }); } }
    ] },
    { lay: '2r', p: [
      { pic: 'r_nap', zoom: [.5, .58, 1.06], cats: [S('curl', 50, 53, 1.2, { open: 0, cut: [.5, .703, .001, .001] })], fx: [{ k: 'zzz', x: .66, y: .34 }], sfx: [{ t: ['VROOOM', 'VROOOM'], x: .28, y: .14, s: .11 }], cap: ['Eat first. Then a nap. Oh no, the van is moving!', 'Makan dulu. Lepas itu tidur. Alamak, lori dah jalan!'], capb: 1, snd: a => { a.tone(74, .9, { type: 'sawtooth', v: .05, to: 96, cut: 320 }); } },
      { pic: 'r_storm', zoom: [.46, .55, 1.02], cats: [S('belly', 36, 48, 1.0, { rot: .5, talk: 1 })], fx: drops, sfx: [{ t: ['KRAAAK!', 'KRAAAK!'], x: .30, y: .14, s: .13 }, { t: ['BUMP', 'GEDEBUK'], x: .30, y: .90, s: .09, col: '#ff9a7a', a: .05 }], shake: 1, snd: a => { a.noise(.9, { v: .2, f: 900, to: 90 }); } }
    ] },
    { lay: '2', p: [
      { pic: 'r_wet', zoom: [.5, .66, 1.06], cats: [S('sit', 46, 71, .98, { wet: 1, ears: .9, talk: 1, look: [.2, -.5] })], fx: drops, cap: ['Rain. A new town. And the van is gone.', 'Hujan. Bandar baru. Lori pun dah hilang.'], say: [{ t: ['Meow... this is not my sofa.', 'Meow... ini bukan sofa saya.'], x: .76, y: .32, w: .36, to: [.57, .50] }], snd: a => { a.noise(1.6, { v: .05, f: 2600, to: 1800, rise: .4 }); a.tone(620, .4, { type: 'triangle', v: .07, to: 400, rise: .05 }); } },
      { pic: 'r_cicak', zoom: [.52, .62, 1.04], cats: [S('sit', 31, 73, 1.05, { look: [.8, .4] })], fx: drops, say: [{ t: ['Psst! I am Cik Cak. I know every street here.', 'Psst! Saya Cik Cak. Semua jalan di sini saya tahu.'], x: .36, y: .13, w: .58, to: [.68, .42] }] }
    ] },
    { lay: '2r', p: [
      { pic: 'r_friend', zoom: [.52, .70, 1.04], cats: [S('stand', 21, 73, .72, { look: [.8, 0] }), C('belang', 'paw', 79, 66, .84, { flip: 1, talk: 1 })], sfx: [{ t: ['MEOW!', 'MEOW!'], x: .74, y: .33, s: .11, col: '#ff9a5c' }], cap: ['Follow the paw prints. A friend waits at the end of every street.', 'Ikut tapak kaki. Ada kawan menunggu di hujung setiap jalan.'] },
      { pic: 'r_jump', zoom: [.5, .50, 1.0], cats: [S('stand', 50, 58, 1.2, { v: 1.5, rot: -.14, talk: 1 })], sfx: [{ t: ['JUMP!', 'JOM!'], x: .22, y: .16, s: .15 }], say: [{ t: ['Home, here I come!', 'Rumah, tunggu saya!'], x: .30, y: .88, w: .50 }], snd: a => { for (let i = 0; i < 4; i++) a.tone([523, 659, 784, 1047][i], .4, { v: .05, at: i * .11, rise: .02 }); } }
    ] }
  ],
  guide: touch => [
    { pic: 'g_goal', ring: [.51, .47, .09, .10], t: ['Yellow paw prints show the way. Just follow them!', 'Tapak kaki kuning tunjuk jalan. Ikut saja!'] },
    touch ? { pic: 'g_walk', drag: [.123, .733, .123, .60, .123, .733], ring: [.123, .733, .085], t: ['Put your left thumb here and push to walk. Push far to run.', 'Letak ibu jari kiri di sini dan tolak untuk jalan. Tolak jauh untuk lari.'] } : { pic: 'g_goal', ring: [.5, .68, .10], t: ['Walk with W A S D or the arrow keys. Hold Shift to run.', 'Jalan dengan W A S D atau anak panah. Tekan Shift untuk lari.'] },
    { pic: 'g_look', drag: [.60, .42, .76, .42, .60, .42], ring: [.68, .42, .13], t: touch ? ['Move your right thumb on the picture to look around.', 'Gerakkan ibu jari kanan pada gambar untuk lihat sekeliling.'] : ['Drag the mouse to look around.', 'Seret tetikus untuk lihat sekeliling.'] },
    { pic: 'g_jump', tap: [.907, .80], ring: [.907, .80, .075], t: touch ? ['See a yellow ring? Press Jump. I will land right on it.', 'Nampak bulatan kuning? Tekan Lompat. Saya akan mendarat di situ.'] : ['See a yellow ring? Press Space. I will land right on it.', 'Nampak bulatan kuning? Tekan Space. Saya akan mendarat di situ.'] },
    { pic: 'g_paw', tap: [.782, .846], ring: [.782, .846, .06], t: touch ? ['Near a bell or a lantern, press Paw. The gate will open.', 'Dekat loceng atau tanglung, tekan Tapak. Pintu akan buka.'] : ['Near a bell or a lantern, press E. The gate will open.', 'Dekat loceng atau tanglung, tekan E. Pintu akan buka.'] },
    { pic: 'g_claw', tap: [.907, .547], ring: [.907, .547, .06], t: touch ? ['A gangster cat or a naughty bird? Press Claw when it comes close. It will run away!', 'Ada kucing samseng atau burung nakal? Tekan Cakar bila ia dekat. Ia akan lari!'] : ['A gangster cat or a naughty bird? Press F when it comes close. It will run away!', 'Ada kucing samseng atau burung nakal? Tekan F bila ia dekat. Ia akan lari!'] },
    { pic: 'g_care', ring: [.325, .485, .11], t: ['Careful with dogs, scooters and water. Each hit takes one heart.', 'Hati-hati dengan anjing, skuter dan air. Kena sekali, hilang satu hati.'] },
    { pic: 'g_end', ring: [.53, .57, .12], happy: 1, t: ['Reach your friend to finish the street. Find all 5 fish for more stars!', 'Sampai kepada kawan untuk tamat. Cari semua 5 ikan untuk lebih bintang!'] }
  ]
});
}
