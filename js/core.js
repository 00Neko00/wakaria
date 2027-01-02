// Shared shell: menu, screens, input, sound, saving. Each game calls BG.add({...}).
const BG = (() => {
const $ = s => document.querySelector(s), games = [];
const KEY = 'big-games-v1';
let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const get = (id, k, d) => mem[id]?.[k] ?? d;
const set = (id, k, v) => { (mem[id] ??= {})[k] = v; mem._t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} keep(); BG.onsave?.(); };
// A second copy of the save: a page opened as a file can lose the first one. The newer copy wins at the start.
let db2 = null, keepT = 0;
const keepNow = () => { keepT = 0; try { db2?.transaction('s', 'readwrite').objectStore('s').put(JSON.stringify(mem), KEY); } catch {} };
const keep = () => { if (!keepT) keepT = setTimeout(keepNow, 150); };
const heal = new Promise(done => { setTimeout(done, 700); try { const q = indexedDB.open('big-games', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onerror = q.onblocked = done; q.onsuccess = () => { db2 = q.result; const r = db2.transaction('s').objectStore('s').get(KEY); r.onerror = done; r.onsuccess = () => { try { const o = JSON.parse(r.result || 'null'); if (o && (o._t || 0) > (mem._t || 0)) { mem = o; localStorage.setItem(KEY, r.result); } else if (mem._t) keep(); } catch {} done(); }; }; } catch { done(); } });
addEventListener('pagehide', () => { if (keepT) { clearTimeout(keepT); keepNow(); } });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- small helpers ----
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t)))})`; };
const circle = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (f) { c.fillStyle = f; c.fill(); } };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); if (f) { c.fillStyle = f; c.fill(); } };
const poly = (c, pts, f) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } };
const grad = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
const glows = {};
const glow = (c, x, y, r, col, a = 1) => {
  let g = glows[col];
  if (!g) { g = glows[col] = document.createElement('canvas'); g.width = g.height = 64; const k = g.getContext('2d'), q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, col); q.addColorStop(1, col + '00'); k.fillStyle = q; k.fillRect(0, 0, 64, 64); }
  const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = o;
};
const eyes = (c, x, y, gap, r, lx = 0, ly = 0, col = '#1f1b2e') => { for (const s of [-1, 1]) { circle(c, x + s * gap, y, r, '#fff'); circle(c, x + s * gap + lx * r * .4, y + ly * r * .4, r * .55, col); } };
class Parts {
  constructor() { this.l = []; }
  add(o) { if (this.l.length < 420) this.l.push({ vx: 0, vy: 0, g: 0, r: 3, life: .6, t: 0, col: '#fff', ...o }); }
  burst(x, y, n, col, sp = 160, o = {}) { for (let i = 0; i < n; i++) { const a = rand(6.28), v = rand(.3, 1) * sp; this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: Array.isArray(col) ? pick(col) : col, r: rand(2, 5), life: rand(.3, .8), ...o }); } }
  update(dt) { this.l = this.l.filter(p => { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t < p.life; }); }
  draw(c) { for (const p of this.l) { const k = 1 - p.t / p.life; c.globalAlpha = Math.min(1, k * 1.6); if (p.sq) { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 6 + p.x); c.fillStyle = p.col; c.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); c.restore(); } else circle(c, p.x, p.y, p.r * (p.keep ? 1 : k), p.col); } c.globalAlpha = 1; }
}

// ---- sound: everything is made by code ----
const A = { ctx: null, on: get('app', 'sound', true), timer: 0 };
const wake = () => { if (!A.on) return; try { A.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {}); if (!A.out) { A.out = A.ctx.createGain(); A.out.gain.value = .7; const q = A.ctx.createDynamicsCompressor(); q.threshold.value = -9; q.knee.value = 8; q.ratio.value = 8; q.attack.value = .003; q.release.value = .18; A.out.connect(q); q.connect(A.ctx.destination); A.mus = A.ctx.createGain(); A.mus.connect(A.out); } } catch {} };
const tone = (f, d = .15, { type = 'sine', v = .2, to, at = 0, rise = .008, cut, cutTo, bus } = {}) => {
  if (!A.on || !A.out || A.ctx.state !== 'running') return;
  const t = A.ctx.currentTime + at, o = A.ctx.createOscillator(), g = A.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  let end = o; if (cut) { end = A.ctx.createBiquadFilter(); end.type = 'lowpass'; end.frequency.setValueAtTime(cut, t); end.frequency.exponentialRampToValueAtTime(cutTo || cut, t + rise + .02); o.connect(end); }
  end.connect(g).connect(bus === 'mus' ? A.mus : bus || A.out); o.start(t); o.stop(t + d + .02);
};
// make the music step back for a moment so a big sound stands out
const duck = d => { if (!A.mus || A.ctx.state !== 'running') return; const t = A.ctx.currentTime, g = A.mus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.15, t, .06); g.setTargetAtTime(1, t + d, .5); };
let nb;
const noise = (d = .2, { v = .2, f = 900, to, type = 'lowpass', at = 0, rise = 0, bus } = {}) => {
  if (!A.on || !A.out || A.ctx.state !== 'running') return;
  if (!nb) { nb = A.ctx.createBuffer(1, A.ctx.sampleRate, A.ctx.sampleRate); const b = nb.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; }
  const t = A.ctx.currentTime + at, s = A.ctx.createBufferSource(), q = A.ctx.createBiquadFilter(), g = A.ctx.createGain();
  s.buffer = nb; s.loop = true; q.type = type; q.frequency.setValueAtTime(f, t); if (to) q.frequency.exponentialRampToValueAtTime(to, t + d);
  if (rise) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + rise); } else g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(q).connect(g).connect(bus || A.out); s.start(t); s.stop(t + d);
};
const music = m => {
  clearInterval(A.timer); if (!m) return;
  const r = rng(m.seed), step = 30 / m.bpm, hz = n => 440 * 2 ** ((n - 69) / 12);
  const lead = Array.from({ length: 32 }, (_, i) => r() < (i % 2 ? .35 : .75) ? Math.floor(r() * 5) : -1);
  let i = 0, next = 0;
  A.timer = setInterval(() => {
    if (state !== 'play' || !A.on || A.ctx?.state !== 'running') { next = 0; return; }
    const now = A.ctx.currentTime; if (next < now) next = now + .05;
    while (next < now + .3) {
      const root = m.root + m.chords[Math.floor(i / 8) % m.chords.length], at = next - now, k = lead[i % 32];
      if (i % 4 === 0) tone(hz(root - 12), step * 3, { type: 'triangle', v: .09, at, bus: 'mus' });
      if (k >= 0) tone(hz(root + 12 + m.scale[k]), step * 1.6, { type: m.wave || 'sine', v: m.v || .035, at, bus: 'mus' });
      if (m.drum && i % 2) noise(.04, { v: .02, f: 6000, type: 'highpass', at });
      i++; next += step;
    }
  }, 90);
};
const sfx = {
  tap: () => tone(520, .07, { type: 'triangle', v: .14 }),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, .16, { type: 'triangle', v: .15, at: i * .06 })),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .32, { type: 'triangle', v: .17, at: i * .1 })),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, .32, { type: 'triangle', v: .15, at: i * .15 })),
  boom: () => { noise(.5, { v: .45, f: 900, to: 60 }); tone(110, .4, { v: .3, to: 35 }); },
  hurt: () => { tone(220, .25, { type: 'sawtooth', v: .13, to: 80 }); noise(.15, { v: .15 }); }
};

// ---- stage ----
let cur = null, def = null, opt = null, state = 'menu', W = 0, H = 0, last = 0, clock = 0, hudKey = '', chooser = null, raf = 0, toastT = 0, rot = false;
const cv = $('#cv'), ctx = cv.getContext('2d');
const size = () => {
  const d = Math.min(devicePixelRatio || 1, 2); const iw = innerWidth, ih = innerHeight, st = $('#stage');
  // games marked wide always play sideways on a phone: if the screen is upright, the game view is turned instead. Menus and comics stay upright
  rot = !!def?.wide && coarse() && iw < ih && state !== 'intro' && state !== 'menu'; W = rot ? ih : iw; H = rot ? iw : ih;
  st.classList.toggle('rot', rot); st.classList.toggle('short', H < 480); st.classList.toggle('slim', H < 480 && W < 660); st.classList.toggle('tiny', H < 345); st.style.width = rot ? W + 'px' : ''; st.style.height = rot ? H + 'px' : ''; st.style.transform = rot ? `translateX(${iw}px) rotate(90deg)` : '';
  cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); cur?.resize?.(W, H);
};
// how the person plays on a computer: 'mouse' or 'keys'. Phones always use touch.
const coarse = () => matchMedia('(pointer:coarse)').matches;
let ctl = get('app', 'ctl', 'mouse') === 'keys' ? 'keys' : 'mouse', nag = 0;
const how = () => coarse() ? def.phone : def.ctl ? def.ctl[ctl] : def.pc;
const picker = () => coarse() ? '' : def.ctl ? `<div class="ctl" role="group" aria-label="Play with"><b>Play with</b>${[['mouse', 'Mouse'], ['keys', 'Keyboard']].map(([k, n]) => `<button type="button" data-c="${k}" aria-pressed="${ctl === k}">${n}</button>`).join('')}</div>` : def.typing ? '' : '<p class="only">This game is played with the mouse only.</p>';
// a game can offer choices of its own, such as the language of its words
// a game with def.diffs has three sets of levels. Easy keeps the old save names, the other two add a letter
const DF = [['easy', 'Easy', 'Mudah', ''], ['normal', 'Normal', 'Biasa', '-n'], ['hard', 'Hard', 'Sukar', '-h']], diff = () => def.diffs ? get(def.id, 'diff', 'easy') : 'easy', dk = (k, d = opt?.diff || diff()) => k + (def.diffs ? DF.find(x => x[0] === d)?.[3] || '' : '');
const opts = () => { const o = def.option ? [].concat(def.option) : []; return def.diffs && !o.some(x => x.key === 'diff') ? [{ key: 'diff', name: ms() ? 'Kesukaran' : 'Difficulty', vals: DF.map(d => [d[0], ms() ? d[2] : d[1]]) }, ...o] : o; };
const extra = playing => opts().filter(o => !playing || o.key !== 'diff').map(o => { const v = get(def.id, o.key, o.vals[0][0]); return `<div class="ctl opt" role="group" aria-label="${o.name}"><b>${o.name === 'Language' && ms() ? 'Bahasa' : o.name}</b>${o.vals.map(([k, n]) => `<button type="button" data-k="${o.key}" data-o="${k}" aria-pressed="${v === k}">${n}</button>`).join('')}</div>`; }).join('');
const wireExtra = () => $('#panel').querySelectorAll('.opt button').forEach(b => b.onclick = () => { const k = b.dataset.k; set(def.id, k, b.dataset.o); sfx.tap(); $('#panel').querySelectorAll(`.opt button[data-k="${k}"]`).forEach(o => o.setAttribute('aria-pressed', o === b)); cur?.opt?.(k, b.dataset.o); if (state === 'intro') intro(); });
const hints = () => { for (const b of $('#touch').children) b.dataset.hint = coarse() ? '' : b.hint?.[ctl] || ''; };
const wirePicker = () => $('#panel').querySelectorAll('.ctl:not(.opt) button').forEach(b => b.onclick = () => { ctl = b.dataset.c; set('app', 'ctl', ctl); sfx.tap(); $('#panel').querySelectorAll('.ctl:not(.opt) button').forEach(o => o.setAttribute('aria-pressed', o === b)); $('#panel .how').textContent = how(); cur?.ctl?.(ctl); hints(); });
const wrong = () => { if (performance.now() - nag < 4000) return; nag = performance.now(); api.toast(ctl === 'keys' ? 'You chose the keyboard. Press Esc to change.' : 'You chose the mouse. Press Esc to change.', 2600); };
const api = {
  get ctl() { return coarse() ? 'touch' : def?.ctl ? ctl : 'mouse'; },
  get W() { return W; }, get H() { return H; }, top: 66, audio: () => A.on && A.out && A.ctx.state === 'running' ? A : null, tone, noise, duck, sfx, calm,
  loadFor: (id, k, d) => get(id, k, d),
  save: (k, v) => set(def.id, k, v), load: (k, d) => get(def.id, k, d),
  hud(items) { const k = JSON.stringify(items); if (k === hudKey) return; hudKey = k; $('#hud').replaceChildren(...items.map(([l, v]) => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = v; d.append(l, b); return d; })); },
  toast(t, ms = 1800) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); },
  button(label, down, up, hint) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onpointerdown = e => { e.preventDefault(); wake(); down(); }; b.onpointerup = b.onpointercancel = () => up?.(); b.hint = hint; $('#touch').append(b); hints(); return b; },
  choose(title, list, cb) {
    state = 'choice'; chooser = cb;
    panel(`<h2>${title}</h2>` + list.map((o, i) => `<button class="pick" data-i="${i}">${o.name}<small>${o.text}</small></button>`).join(''));
    $('#panel').querySelectorAll('.pick').forEach(b => b.onclick = () => { sfx.tap(); hide(); state = 'play'; cb(list[b.dataset.i]); });
  },
  end(r) {
    if (state === 'end') return; state = 'end'; r.win ? sfx.win() : sfx.lose();
    const bk = r.key || 'best', old = get(def.id, bk, null), better = r.score != null && (old === null || (r.low ? r.score < old : r.score > old));
    if (better) set(def.id, bk, r.score);
    const lvl = def.levels && !opt.endless, was = lvl ? get(def.id, dk('stars'), {})[opt.level] || 0 : r.was || 0, paid = r.win ? WEAR.pay(def.id, r.stars ?? 2, was, DF.findIndex(d => d[0] === (opt.diff || diff())), lvl ? opt.level : -1) : null; if (paid && r.foes) { paid.foes = r.foes * 3; paid.total += paid.foes; WEAR.give(paid.foes, def.id); } if (lvl && !r.win) { const f = get(def.id, dk('fails'), {}); f[opt.level] = (f[opt.level] || 0) + 1; set(def.id, dk('fails'), f); }
    if (lvl && r.win) { const s = get(def.id, dk('stars'), {}); s[opt.level] = Math.max(s[opt.level] || 0, r.stars || 1); set(def.id, dk('stars'), s); set(def.id, dk('open'), Math.max(get(def.id, dk('open'), 0), opt.level + 1)); }
    const fmt = def.fmt || (n => n.toLocaleString('en')), n = def.levels?.length, more = r.win && lvl && opt.level + 1 < n;
    const pl = r.win && lvl && def.places && def.placeOf?.(opt.level), hint = pl?.last && def.places[pl.id]?.hint, here = pl?.last && pl.next; const sg = r.win && lvl ? SAGA.won(def.id) : null; if (sg) sg.from = def.id; const mine = def, sess = cur; if (r.win) WOW.boom(def.id, r.stars ?? 2);
    setTimeout(() => {
      if (cur !== sess || def !== mine) return;
      panel(`<h2>${r.title}</h2>${r.stars != null ? `<div class="stars">${star(r.stars, 3)}</div>` : ''}${r.score != null ? `<div class="score">${fmt(r.score)}</div>` : ''}<p class="tx">${r.text || ''}${r.score != null ? (better && old !== null ? (ms() ? ' Rekod baru!' : ' New best!') : ` ${ms() ? 'Terbaik' : 'Best'}: ${fmt(better ? r.score : old)}.`) : ''}</p>${paid ? payLine(paid) : ''}${sg ? SAGA.html(sg, ms()) : hint ? `<p class="hint">${hint[+ms()]}</p>` : ''}
      <div class="row">${more || r.next ? '<button class="go" id="nx">' + (r.next ? r.next.name : here ? (ms() ? 'Ke ' : 'Go to ') + here : ms() ? 'Seterusnya' : 'Next level') + '</button>' : ''}<button class="${more || r.next ? 'soft' : 'go'}" id="ag">${r.win === false ? (ms() ? 'Cuba lagi' : 'Try again') : (ms() ? 'Main lagi' : 'Play again')}</button>${sg ? `<button class="nxg" id="ng">${ms() ? 'Cerita: ' : 'Story: '}${games.find(g => g.id === sg.to).name}</button>` : ''}<button class="soft" id="mn">${opt.house ? (ms() ? 'Rumah' : 'Houses') : n ? (ms() ? 'Peta' : 'Levels') : (ms() ? 'Semua permainan' : 'All games')}</button></div>`, r.win);
      if (r.win) WOW.show(r.stars, r.score, fmt, paid);
      if (sg) $('#ng').onclick = () => go2(sg.to); if (more || r.next) $('#nx').onclick = () => play(r.next ? r.next.opt : { level: opt.level + 1 });
      $('#ag').onclick = () => play(opt); $('#mn').onclick = () => opt.house ? def.houses(levels, play) : n ? levels() : home();
      $('#panel .go').focus({ preventScroll: true });
    }, r.wait ?? 700);
  }
};
const S = '<path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3 1.800 9.300l7.100-.9z"/>';
// 28 pearl coins, and what the costume and the gift add
const payLine = p => `<p class="pay">${WEAR.coin(p.g)}<b data-n="${p.total}">+${p.total}</b><span>${WEAR.coinName(p.g, p.total)}</span>${p.plus || p.gift || p.foes ? `<small>${[p.plus && `${ms() ? 'kostum' : 'costume'} +${p.plus}`, p.gift && `🎁 +${p.gift}`, p.foes && `${ms() ? 'pengacau' : 'troublemakers'} +${p.foes}`].filter(Boolean).join(' · ')}</small>` : ''}</p>`;
const star = (n, of) => Array.from({ length: of }, (_, i) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${i < n ? 'on' : ''}">${S}</svg>`).join('');
// the win show: a burst over the game, turning light, a word that drops in, stars that fly to their place, and small things of that game raining down
const WOW = (() => {
  const TAU = Math.PI * 2, KIT = { reefwake: ['bubble', ['#7fe9ff', '#ffd23f', '#ff8ab8', '#ffffff']], wildspring: ['leaf', ['#7ed348', '#c9ec5a', '#ffb73a', '#3fa35a']], lanternroot: ['spark', ['#ffd76a', '#ffad3a', '#fff3c4', '#9be8c8']], kampungpaws: ['paw', ['#ff8ab0', '#ffb73a', '#8a63e0', '#ffffff']], monsoondepot: ['ticket', ['#ffdf8a', '#ff7a5a', '#4fc2a4', '#fff6dc']], rainwhisker: ['drop', ['#6ac8ff', '#ffd23f', '#ff8a6a', '#b8f0ff']] };
  let P = [], cv, c, raf = 0, T = 0, last = 0, kit = ['dot', ['#ffc832', '#ff5a3c', '#5ad0ff', '#fff']], wave = [], rain = 0, ts = [], on = 0;
  const rnd = (a, b) => a + Math.random() * (b - a), later = (f, t) => ts.push(setTimeout(f, t));
  const star5 = (r, k = .46) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, q = i % 2 ? r * k : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
  const SH = {
    dot: r => { c.fillRect(-r, -r * .55, r * 2, r * 1.1); }, star: r => { star5(r * 1.25); c.fill(); },
    bubble: r => { c.globalAlpha *= .9; c.lineWidth = r * .28; c.beginPath(); c.arc(0, 0, r * 1.1, 0, TAU); c.stroke(); c.globalAlpha *= .25; c.fill(); c.globalAlpha *= 4; c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .4, -r * .4, r * .25, 0, TAU); c.fill(); },
    leaf: r => { c.beginPath(); c.moveTo(-r * 1.5, 0); c.quadraticCurveTo(0, -r * 1.2, r * 1.5, 0); c.quadraticCurveTo(0, r * 1.2, -r * 1.5, 0); c.fill(); c.strokeStyle = 'rgba(20,60,10,.45)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-r * 1.4, 0); c.lineTo(r * 1.4, 0); c.stroke(); },
    spark: r => { star5(r * 1.5, .2); c.fill(); }, drop: r => { c.beginPath(); c.moveTo(0, -r * 1.7); c.quadraticCurveTo(r * 1.5, r * .5, 0, r * 1.1); c.quadraticCurveTo(-r * 1.5, r * .5, 0, -r * 1.7); c.fill(); },
    paw: r => { c.beginPath(); c.ellipse(0, r * .45, r * .85, r * .68, 0, 0, TAU); c.fill(); for (const [x, y] of [[-.95, -.25], [-.36, -.8], [.36, -.8], [.95, -.25]]) { c.beginPath(); c.arc(x * r, y * r, r * .32, 0, TAU); c.fill(); } },
    ticket: r => { c.fillRect(-r * 1.5, -r * .8, r * 3, r * 1.6); c.fillStyle = 'rgba(90,40,10,.4)'; c.fillRect(-r * .1, -r * .8, r * .2, r * 1.6); c.fillRect(-r * 1.1, -r * .2, r * .7, r * .4); }
  };
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5), w = innerWidth, h = innerHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } c.setTransform(d, 0, 0, d, 0, 0); return [w, h]; };
  const add = (x, y, a, v, o = {}) => { if (P.length > 420) P.shift(); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(5, 10), a: rnd(0, TAU), w: rnd(-7, 7), f: rnd(0, TAU), g: 520, d: 1.5, l: rnd(1.6, 2.8), k: Math.random() < .55 ? kit[0] : Math.random() < .5 ? 'dot' : 'star', col: kit[1][Math.random() * 4 | 0], ...o }); };
  const burst = (x, y, n, v, o) => { for (let i = 0; i < n; i++) add(x, y, rnd(0, TAU), v * rnd(.35, 1), o); };
  const ring = (x, y, R, col = '#fff6cf', t = .7) => wave.push({ x, y, R, col, t: 0, d: t });
  const frame = now => {
    raf = 0; const dt = Math.max(.001, Math.min(.04, (now - last) / 1000 || .016)); last = now; T += dt; const [w, h] = size(); c.clearRect(0, 0, w, h);
    if (rain > 0) { rain -= dt; for (let i = 0; i < 2; i++) if (Math.random() < .55) add(rnd(0, w), -14, TAU / 4, rnd(60, 150), { g: 60, d: .3, l: 5 }); }
    for (const q of wave) { q.t += dt; const k = Math.min(1, q.t / q.d), e = 1 - (1 - k) ** 3; c.globalAlpha = (1 - k) * .85; c.strokeStyle = q.col; c.lineWidth = 2 + 20 * (1 - k); c.beginPath(); c.arc(q.x, q.y, q.R * e, 0, TAU); c.stroke(); } wave = wave.filter(q => q.t < q.d);
    for (const q of P) { q.l -= dt; const s = Math.exp(-q.d * dt); q.vx *= s; q.vy = q.vy * s + q.g * dt; q.x += (q.vx + Math.sin(T * 3 + q.f) * 22) * dt; q.y += q.vy * dt; q.a += q.w * dt; c.save(); c.globalAlpha = Math.min(1, q.l * 2); c.translate(q.x, q.y); c.rotate(q.k === 'drop' ? 0 : q.a); if (q.k === 'dot' || q.k === 'ticket') c.scale(1, .35 + .65 * Math.abs(Math.cos(T * 5 + q.f))); c.fillStyle = c.strokeStyle = q.col; SH[q.k](q.r); c.restore(); } P = P.filter(q => q.l > 0 && q.y < h + 30); c.globalAlpha = 1;
    if (on && (P.length || wave.length || rain > 0)) raf = requestAnimationFrame(frame); else c.clearRect(0, 0, w, h);
  };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const off = () => { on = 0; ts.forEach(clearTimeout); ts = []; P = []; wave = []; rain = 0; $('#over').classList.remove('win', 'top3'); $('#panel').classList.remove('win'); $('#rays')?.remove(); cv?.remove(); };
  const begin = id => { off(); on = 1; kit = KIT[id] || ['dot', ['#ffc832', '#ff5a3c', '#5ad0ff', '#fff']]; if (!cv) { cv = document.createElement('canvas'); cv.id = 'wow'; cv.setAttribute('aria-hidden', 'true'); c = cv.getContext('2d'); } $('#stage').append(cv); };
  return {
    off,
    boom(id, n) { begin(id); if (calm) return; const w = innerWidth, h = innerHeight; ring(w / 2, h * .5, Math.hypot(w, h) * .6, '#fff3b8', .9); burst(w / 2, h * .5, 46 + n * 14, Math.min(900, w * .9 + 150), {}); noise(.5, { v: .12, f: 500, to: 3200, type: 'bandpass' }); later(() => { ring(w * .2, h * .4, w * .2, kit[1][0]); burst(w * .2, h * .4, 22, 420); }, 240); later(() => { ring(w * .8, h * .35, w * .2, kit[1][1]); burst(w * .8, h * .35, 22, 420); }, 420); run(); },
    show(n, score, fmt, paid) {
      if (!on) begin(def.id); const pn = $('#panel'), ov = $('#over'), m = ms(), s3 = n ?? 2, word = m ? ['', 'BAGUS!', 'HEBAT!', 'SEMPURNA!'][s3] : ['', 'NICE!', 'GREAT!', 'PERFECT!'][s3]; ov.classList.add('win'); pn.classList.add('win'); if (s3 === 3) ov.classList.add('top3');
      const ry = document.createElement('i'); ry.id = 'rays'; ry.setAttribute('aria-hidden', 'true'); ov.prepend(ry); const b = document.createElement('div'); b.className = 'wd'; b.setAttribute('aria-hidden', 'true'); b.append(...[...word].map((t, i) => { const e = document.createElement('b'); e.textContent = t; e.style.setProperty('--i', i); return e; })); pn.prepend(b);
      if (calm) return; const mid = e => { const q = e.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2, q.width]; };
      later(() => { const [x, y] = mid(b); ring(x, y, 260); burst(x, y, 26, 620); tone(130, .3, { type: 'triangle', v: .16, to: 70 }); run(); }, 300);
      [...pn.querySelectorAll('.stars svg')].forEach((e, i) => { if (!e.classList.contains('on')) return; const t = 520 + i * 330; e.style.setProperty('--t', t + 'ms'); e.style.setProperty('--x', [-46, 0, 46][i] + 'vw'); later(() => { const [x, y, z] = mid(e); ring(x, y, z * 1.7, '#ffe27a', .5); burst(x, y, 18, 430, { k: 'star', col: '#ffd23f', r: 6, l: .9 }); [0, 4, 7].forEach((k, j) => tone(523 * 2 ** ((i * 4 + k) / 12), .35, { type: 'triangle', v: .09, at: j * .045 })); run(); }, t + 330); });
      const sc = pn.querySelector('.score'); if (sc && score > 0) { const t0 = performance.now() + 500, go = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0) / 900)); sc.textContent = fmt(Math.round(score * (1 - (1 - k) ** 3))); if (k < 1 && on && sc.isConnected) requestAnimationFrame(go); else sc.textContent = fmt(score); }; go(); }
      const end = 1000 + s3 * 330, pb = pn.querySelector('.pay b'); if (pb) { pb.textContent = '+0'; for (let i = 1; i <= 8; i++) later(() => { pb.textContent = '+' + Math.round(paid.total * i / 8); tone(1180 + i * 55, .09, { type: 'square', v: .035 }); tone(1760 + i * 80, .16, { type: 'triangle', v: .05, at: .04 }); if (i === 8) { const [x, y] = mid(pb); burst(x, y, 14, 300, { k: 'dot', col: '#ffc832', r: 5, l: .8 }); run(); } }, end - 260 + i * 75); } later(() => { rain = s3 === 3 ? 5 : s3 === 2 ? 2.5 : 1.2; if (s3 === 3) { for (const x of [0, 1]) for (let i = 0; i < 40; i++) add(x * innerWidth, innerHeight, x ? rnd(-2.5, -1.9) : rnd(-1.24, -.64), rnd(700, 1350), { l: 3 }); [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .7, { type: 'triangle', v: .08, at: i * .06 })); noise(.6, { v: .06, f: 3000, to: 6000, type: 'bandpass' }); } run(); }, end);
    }
  };
})();
const panel = (h, keep) => { if (!keep) WOW.off(); $('#panel').innerHTML = h; $('#over').hidden = false; $('#over').scrollTop = 0; };
const hide = () => { WOW.off(); $('#over').hidden = true; };
const stop = () => { WOW.off(); $('#wear').hidden = true; window.COMIC?.close(); def?.book?.close?.(); try { cur?.destroy?.(); } catch (e) { console.error(e); } cur = null; $('#touch').replaceChildren(); $('#gl').style.visibility = 'hidden'; $('#hud').replaceChildren(); hudKey = ''; $('#toast').classList.remove('on'); };
const script = src => new Promise((ok, no) => { if (document.querySelector(`[data-lib="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = BG.ver(src); s.dataset.lib = src; s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.head.append(s); });

// the comic and the guide: shown by themselves the first time a game is opened, and by a button any time after
const tale = (what, then) => { hide(); state = 'intro'; size(); COMIC.open(def, what, () => [W, H], () => rot, then); };
const tales = () => def.story ? `<div class="tale">${def.houses ? `<button type="button" class="soft" data-t="houses">${ms() ? 'Rumah' : 'Houses'}</button>` : ''}${def.cats ? `<button type="button" class="soft" data-t="cats">${ms() ? 'Kucing' : 'Cats'}</button>` : ''}<button type="button" class="soft" data-t="story">${ms() ? 'Komik' : 'Comic'}</button><button type="button" class="soft" data-t="guide">${ms() ? 'Cara bermain' : 'How to play'}</button><button type="button" class="soft" data-t="shop">${ms() ? 'Kostum' : 'Costumes'}</button></div>` : '';
const ms = () => get(def.option ? def.id : 'app', 'lang', 'en') === 'ms';
const wireTale = back => $('#panel').querySelectorAll('.tale button').forEach(b => b.onclick = () => { sfx.tap(); wake(); b.dataset.t === 'shop' ? SHOP.open(back) : b.dataset.t === 'cats' ? def.cats(back) : b.dataset.t === 'houses' ? def.houses(back, play) : tale(b.dataset.t, back); });
let only = false; const levels = () => { only = true; intro(); }; // only = show just the level map, without the game's front page
function intro() {
  const lvOnly = only; only = false; $('#home').textContent = ms() ? 'Permainan' : 'Games';
  stop(); state = 'intro'; size(); music(null); $('#pause').hidden = true;
  if (def.story && window.COMIC && !get(def.id, 'tale', 0)) { const d = def, ok = () => { set(d.id, 'tale', 1); if (def === d) intro(); }; tale('story', () => tale('guide', ok)); return; }
  const lv = def.levels, real = get(def.id, dk('open', diff()), 0), open = ACCOUNT.admin && lv ? lv.length : real, st = get(def.id, dk('stars', diff()), {}), gr = def.groups, free = i => ACCOUNT.admin || def.allOpen || (gr ? gr.some(g => g.at === i) || st[i - 1] || st[i] : i <= open), first = lv ? (gr ? Math.max(0, lv.findIndex((_, i) => free(i) && !st[i])) : Math.min(real, lv.length - 1)) : 0;
  if (def.map) return mapIntro(open, st, first, lvOnly);
  const best = !lv && get(def.id, 'best', null), fmt = def.fmt || (n => n.toLocaleString('en'));
  const go = `<div class="row top"><button class="go" id="go">${gr ? 'Play' : lv ? 'Play level ' + (first + 1) : 'Play'}</button>${def.book ? `<button class="soft" id="bo">${def.book.label}</button>` : ''}</div>`;
  panel(`<h2>${def.name}</h2><p class="goal">${def.goal}</p><div class="opts">${picker()}${extra()}</div>${def.story ? tales() : `<p class="how">${how()}</p>`}${gr ? go : ''}
  ${lv ? `<div class="lvs${gr ? ' gr' : ''}">${lv.map((n, i) => `${gr?.some(g => g.at === i) ? `<h3>${gr.find(g => g.at === i).n}</h3>` : ''}<button class="lv ${i === first ? 'cur' : ''}" data-i="${i}" ${free(i) ? '' : 'disabled'} aria-label="Level ${i + 1}: ${n}, ${st[i] || 0} stars">${gr ? i - gr.filter(g => g.at <= i).pop().at + 1 : i + 1}<i>${star(st[i] || 0, 3)}</i></button>`).join('')}</div>` : best !== null && best !== false ? `<p>Best so far: ${fmt(best)}</p>` : ''}${gr ? '' : go}`);
  $('#panel').querySelectorAll('.lv').forEach(b => b.onclick = () => play({ level: +b.dataset.i })); if (lv && H < 480) pager(first);
  wirePicker(); wireExtra(); wireTale(intro); $('#go').onclick = () => play({ level: first }); if (def.book) $('#bo').onclick = () => { sfx.tap(); panel(def.book.html()); def.book.open?.(); $('#bb').onclick = () => { def.book.close?.(); intro(); }; $('#bb').focus({ preventScroll: true }); };
  $('#go').focus({ preventScroll: true });
}
// a short screen shows one row of levels at a time, so nothing needs scrolling
function pager(first) {
  const box = $('#panel .lvs'), B = [...box.querySelectorAll('.lv')], G = def.groups || def.parts, per = 8, pg = []; if (G) G.forEach((g, i) => { const z = G[i + 1]?.at ?? B.length; for (let a = g.at; a < z; a += per) pg.push([a, Math.min(z, a + per), g.n]); }); else for (let a = 0; a < B.length; a += per) pg.push([a, Math.min(B.length, a + per), '']);
  box.classList.add('one'); box.querySelectorAll('h3').forEach(h => h.remove()); const top = document.createElement('div'); top.className = 'pg'; top.innerHTML = '<button type="button" class="soft" aria-label="Levels before">‹</button><b></b><button type="button" class="soft" aria-label="More levels">›</button>'; box.before(top); const [a, b] = top.querySelectorAll('button'); let k = Math.max(0, pg.findIndex(p => first >= p[0] && first < p[1]));
  const draw = () => { const [x, z, n] = pg[k]; B.forEach((e, i) => { e.hidden = i < x || i >= z; }); top.querySelector('b').textContent = (n ? n + ' · ' : '') + `Levels ${x + 1} to ${z}`; a.disabled = !k; b.disabled = k === pg.length - 1; }; a.onclick = () => { k--; sfx.tap(); draw(); }; b.onclick = () => { k++; sfx.tap(); draw(); }; if (pg.length < 2) a.hidden = b.hidden = true; draw();
}
// games with hundreds of levels: one chapter at a time on a winding path. Swipe, use the arrows, or pick a chapter from the list
function mapIntro(open, st, first, bare) {
  const M = def.map, total = def.levels.length, chs = Math.ceil(total / M.per), best = def.endless && get(def.id, 'best', null); let ch = Math.floor(first / M.per);
  const all = Object.values(st).reduce((a, b) => a + b, 0), name = c => M.name(c);
  panel(`${bare ? `<h2>${ms() ? 'Pilih tahap' : 'Choose a level'}</h2>` : `<h2>${def.name}</h2><p class="goal">${def.goal}</p><div class="opts">${extra()}</div>${def.story ? tales() : `<p class="how">${how()}</p>`}`}
  <div class="row top"><button class="go" id="go">${ms() ? 'Main tahap' : 'Play level'} ${first + 1}</button>${def.endless ? `<button class="soft" id="el">${def.endless}${best !== null ? ` · best ${best.toLocaleString('en')}` : ''}</button>` : ''}${def.book && !bare ? `<button class="soft" id="bo">${def.book.label}</button>` : ''}${bare && def.houses ? `<button class="soft" id="hs">${ms() ? 'Rumah' : 'Houses'}</button>` : ''}${bare ? `<button class="soft" id="fr">${ms() ? 'Menu permainan' : 'Game menu'}</button>` : ''}</div>
  <div class="map"><div class="mh"><button class="soft" id="mp" aria-label="Chapter before">‹</button><label><select id="ms" aria-label="Chapter">${Array.from({ length: chs }, (_, c) => `<option value="${c}">${c + 1}. ${name(c)}${c * M.per > open ? (ms() ? ' (kunci)' : ' (locked)') : ''}</option>`).join('')}</select><small id="mi"></small></label><button class="soft" id="mx" aria-label="Next chapter">›</button></div><div class="path" id="path"></div><p class="tot">${all.toLocaleString('en')} ${ms() ? 'daripada' : 'of'} ${(total * 3).toLocaleString('en')} ${ms() ? 'bintang' : 'stars'}</p></div>`);
  const box = $('#path'), draw = () => {
    const a = ch * M.per, z = Math.min(total, a + M.per), w = box.clientWidth || 320, cols = Math.max(5, Math.min(9, Math.floor(w / 74))), cw = w / cols, rh = 76, rows = Math.ceil((z - a) / cols), at = i => { const y = Math.floor(i / cols), x = i % cols; return [((y % 2 ? cols - 1 - x : x) + .5) * cw, (y + .5) * rh + Math.sin(x * 1.9 + y) * 7]; };
    let d = '', got = 0; for (let i = 0; i < z - a; i++) { const [x, y] = at(i); if (!i) d = `M${x} ${y}`; else { const [u, v] = at(i - 1); if (Math.abs(v - y) > 40) { const s = Math.floor(i / cols) % 2 ? 1 : -1; d += `C${u + s * cw * .62} ${v} ${x + s * cw * .62} ${y} ${x} ${y}`; } else d += `Q${(u + x) / 2} ${(u < x ? v : y) + 5} ${x} ${y}`; } got += st[a + i] || 0; }
    box.style.height = rows * rh + 'px'; box.style.setProperty('--m', M.col?.(ch) || '#ffb400');
    box.innerHTML = `<svg width="${w}" height="${rows * rh}" aria-hidden="true"><path d="${d}"/></svg>` + Array.from({ length: z - a }, (_, i) => { const n = a + i, [x, y] = at(i); return `<button type="button" class="nd ${st[n] ? 'done' : ''} ${n === first ? 'cur' : ''}" style="left:${x}px;top:${y}px" data-i="${n}" ${n <= open ? '' : 'disabled'} aria-label="Level ${n + 1}, ${st[n] || 0} stars">${n + 1}${n <= open ? `<i>${star(st[n] || 0, 3)}</i>` : ''}</button>`; }).join('');
    $('#ms').value = ch; $('#mi').textContent = ms() ? `Tahap ${a + 1} hingga ${z}, ${got} daripada ${(z - a) * 3} bintang` : `Levels ${a + 1} to ${z}, ${got} of ${(z - a) * 3} stars`; $('#mp').disabled = !ch; $('#mx').disabled = ch === chs - 1;
    box.querySelectorAll('.nd').forEach(b => b.onclick = () => { if (!moved) play({ level: +b.dataset.i }); });
  }, go = c => { c = clamp(c, 0, chs - 1); if (c === ch) return; ch = c; sfx.tap(); draw(); };
  let sx = null, sy = 0, moved = false; box.onpointerdown = e => { sx = rot ? e.clientY : e.clientX; sy = rot ? e.clientX : e.clientY; moved = false; }; box.onpointerup = box.onpointercancel = e => { if (sx === null) return; const dx = (rot ? e.clientY : e.clientX) - sx, dy = (rot ? e.clientX : e.clientY) - sy; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { moved = true; go(ch + (dx < 0 ? 1 : -1)); } };
  $('#mp').onclick = () => go(ch - 1); $('#mx').onclick = () => go(ch + 1); $('#ms').onchange = e => go(+e.target.value); redraw = () => { if (state === 'intro' && box.isConnected) draw(); };
  if (bare) $('#fr').onclick = () => { sfx.tap(); intro(); }; if (bare && def.houses) $('#hs').onclick = () => { sfx.tap(); wake(); def.houses(levels, play); }; if (def.book && !bare) $('#bo').onclick = () => { sfx.tap(); panel(def.book.html()); def.book.open?.(); $('#bb').onclick = () => { def.book.close?.(); intro(); }; $('#bb').focus({ preventScroll: true }); }; $('#go').onclick = () => play({ level: first }); if (def.endless) $('#el').onclick = () => play({ endless: true }); wirePicker(); wireExtra(); wireTale(intro); draw(); $('#go').focus({ preventScroll: true });
}
let redraw = null;
// full screen and sideways lock where the browser allows it; the turned view covers the rest
const wideOn = () => { if (!def?.wide || !coarse() || document.fullscreenElement) return; try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch {} };
const wideOff = () => { try { screen.orientation?.unlock?.(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {} };
const go2 = id => { wake(); sfx.tap(); if (location.hash.slice(1) === id) show(id); else location.hash = id; };
// the first game played on an upright phone: a short picture that says to turn it
let told = false; const turned = () => { if (!rot || told) return; told = true; const e = document.createElement('div'); e.id = 'turn'; e.innerHTML = `<div><svg viewBox="0 0 64 40" aria-hidden="true"><rect x="2" y="6" width="17" height="30" rx="3.5" opacity=".35"/><path d="M24 11c5-5 11-4 14 2M38 13l1-6M38 13l-6-1"/><rect x="26" y="19" width="34" height="17" rx="3.5"/><path d="M55 25v5"/></svg><b>${ms() ? 'Pusing telefon ke sisi' : 'Turn your phone sideways'}</b></div>`; document.body.append(e); setTimeout(() => e.remove(), 2400); };
async function play(o) {
  wake(); sfx.tap(); wideOn(); const d = def;
  const pl = d.places && !o.endless && d.placeOf?.(o.level ?? 0), sheet = pl && d.places[pl.id]; if (sheet?.pages && window.COMIC && !get(d.id, 'seen', {})[pl.id]) { stop(); hide(); state = 'intro'; size(); music(null); COMIC.open(d, sheet.pages, () => [W, H], () => rot, () => { set(d.id, 'seen', { ...get(d.id, 'seen', {}), [pl.id]: 1 }); if (def === d) play(o); }); return; }
  stop(); if (d.diffs) o = { ...o, diff: o.diff || diff() }; opt = o; state = 'load'; size(); turned();
  const need = d.lib ? [[d.lib, d.libName], ...(d.libs || []), ...(d.more?.(o) || [])].filter(l => !window[l[1]]) : [];
  if (need.length) {
    panel('<h2>Loading</h2><p>Getting the game ready.</p>');
    try { for (const l of need) await script(l[0]); } catch { if (def === d) { panel('<h2>Could not load</h2><p>Check your internet connection, then try again.</p><div class="row"><button class="go" id="ag">Try again</button></div>'); $('#ag').onclick = () => play(o); } return; }
    if (def !== d || state !== 'load') return;
  }
  hide(); WEAR.start(); $('#pause').hidden = false; $('#pause').textContent = ms() ? 'Jeda' : 'Pause'; $('#home').textContent = d.levels ? (ms() ? 'Peta' : 'Levels') : ms() ? 'Permainan' : 'Games';
  if (d.soon?.(o)) { await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); if (def !== d || state !== 'load') return; }
  try { cur = d.create(api, o); } catch (e) { console.error(e); panel('<h2>This game could not start</h2><p>Your device may not support its graphics. The other games should still work.</p>'); state = 'intro'; return; }
  state = 'play'; music(d.music);
}
const snd = () => A.on ? (ms() ? 'Bunyi hidup' : 'Sound on') : (ms() ? 'Bunyi mati' : 'Sound off');
function pause() {
  if (state !== 'play') return; state = 'pause';
  panel(`<h2>${ms() ? 'Jeda' : 'Paused'}</h2><div class="opts">${picker()}${extra(1)}</div><p class="how">${how()}</p>${def.story ? `<div class="tale"><button type="button" class="soft" data-t="guide">${ms() ? 'Cara bermain' : 'How to play'}</button></div>` : ''}<div class="row"><button class="go" id="re">${ms() ? 'Sambung main' : 'Keep playing'}</button><button class="soft" id="ag">${ms() ? 'Mula semula' : 'Start again'}</button><button class="soft" id="so">${snd()}</button>${def.levels ? `<button class="soft" id="lv">${ms() ? 'Peta' : 'Levels'}</button>` : ''}<button class="soft" id="mn">${ms() ? 'Semua permainan' : 'All games'}</button></div>`);
  wirePicker(); wireExtra(); wireTale(() => { state = 'play'; pause(); }); $('#re').onclick = resume; $('#ag').onclick = () => play(opt); $('#mn').onclick = home; if (def.levels) $('#lv').onclick = levels;
  $('#so').onclick = e => { toggle(); e.target.textContent = snd(); };
  $('#re').focus({ preventScroll: true });
}
const resume = () => { hide(); state = 'play'; last = performance.now(); };
const toggle = () => { A.on = !A.on; set('app', 'sound', A.on); wake(); BG.sndText(); sfx.tap(); };
// on the website a guest plays the games in this list; a free account opens the rest. Copies without accounts have every game open
const GUEST = ['reefwake', 'kampungpaws'], locked = id => !!ACCOUNT.live && !ACCOUNT.has && !GUEST.includes(id);
const locks = () => document.querySelectorAll('#posters .poster').forEach((b, i) => { const on = locked(games[i].id); b.classList.toggle('lk', on); let e = b.querySelector('.lkt'); if (on && !e) { e = document.createElement('em'); e.className = 'lkt'; b.append(e); } if (!on) e?.remove(); else e.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.5a5 5 0 0 1 10 0V10" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor"/></svg>' + (get('app', 'lang', 'en') === 'ms' ? 'Akaun percuma' : 'Free account'); });
const show = id => { const g = games.find(g => g.id === id); if (!g) return home(); if (locked(id)) { home(); ACCOUNT.form(true, id); return; } if (def === g && state !== 'menu') return; def = g; $('#menu').hidden = true; $('#stage').hidden = false; document.title = g.name; size(); intro(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };
const home = () => { wideOff(); stop(); state = 'menu'; def = null; music(null); hide(); $('#stage').hidden = true; $('#menu').hidden = false; document.title = 'Wakaria'; if (location.hash) location.hash = ''; posters(); SHOP.menu(); SAGA.menu(); ACCOUNT.menu(); HELLO.menu(); };
function frame(t) {
  if (state === 'menu') return;
  raf = requestAnimationFrame(frame);
  const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; clock += dt;
  if (cur) { if (state === 'play') cur?.update(dt); else if (state === 'end') cur.idle?.(dt); cur?.draw(ctx, W, H); }
  else { ctx.clearRect(0, 0, W, H); def.poster(ctx, W, H, calm ? 0 : clock); }
}
// menu posters: all drawn once; the big one and the hovered one move
const pc = [];
function posters() {
  if (state !== 'menu') return;
  for (const p of pc) { const b = p.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!b.width) continue; p.w = b.width; p.h = b.height; p.cv.width = b.width * d; p.cv.height = b.height * d; p.c.setTransform(d, 0, 0, d, 0, 0); p.g.poster(p.c, p.w, p.h, 1); }
  if (!calm) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
}
let hover = 0, odd = 0;
function tick(t) { if (state !== 'menu') return; raf = requestAnimationFrame(tick); if (odd ^= 1) return; pc.forEach((p, i) => { if (p.w && !HELLO.on) if ((i === 0 && scrollY < p.h) || i === hover) p.g.poster(p.c, p.w, p.h, 1 + t / 1000); }); }

const pt = e => ({ x: rot ? e.clientY : e.clientX, y: rot ? innerWidth - e.clientX : e.clientY, id: e.pointerId, touch: e.pointerType !== 'mouse' });
cv.addEventListener('pointerdown', e => { wake(); if (state !== 'play') return; if (e.pointerType === 'mouse' && api.ctl === 'keys') return wrong(); try { cv.setPointerCapture(e.pointerId); } catch {} cur.down?.(pt(e)); });
cv.addEventListener('pointermove', e => { if (state === 'play' && !(e.pointerType === 'mouse' && api.ctl === 'keys')) cur.move?.(pt(e)); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { cur?.up?.(pt(e), n === 'pointercancel'); });
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (ACCOUNT.on) return; if (SHOP.on) { if (e.code === 'Escape') SHOP.close(); return; } if (state === 'menu' || window.COMIC?.on) return;
  if (e.code === 'Escape' || (e.code === 'KeyP' && !(def.typing && state === 'play'))) { if (state === 'play') pause(); else if (state === 'pause') resume(); return; }
  if (state !== 'play') return;
  if (def.typing) { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Space|Enter|Backspace|Tab)$/.test(e.code)) { e.preventDefault(); document.activeElement?.blur?.(); } cur.key?.(/^[a-z]$/i.test(e.key) ? 'Key' + e.key.toUpperCase() : e.code, true); return; }
  if (/^(Arrow|Space)/.test(e.code)) { e.preventDefault(); document.activeElement?.blur?.(); }
  if (def.ctl && ctl === 'mouse' && !coarse()) { if (/^(Arrow|Space|Key[WASD]$)/.test(e.code)) wrong(); return; }
  if (!e.repeat || (def.rep && /^Arrow/.test(e.code))) cur.key?.(e.code, true);
});
addEventListener('keyup', e => cur?.key?.(e.code, false));
addEventListener('resize', () => { if (state === 'menu') posters(); else { const h = H < 480; size(); if (state === 'intro' && h !== H < 480) intro(); else redraw?.(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h) show(h); else if (state !== 'menu') home(); });

return {
  onsave: null, dump: () => mem, swap: o => { mem = o; mem._t ||= Date.now(); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} keepNow(); },
  save: set, raw: (id, k) => mem[id]?.[k], comicLang: (d, v) => { set(d.option ? d.id : 'app', 'lang', v); }, add: g => { const t = window.TALE?.all[g.id]; if (t) { g.story = t.story; g.guide = t.guide; g.places = t.places; } games.push(g); }, games, Parts, clamp, lerp, rand, pick, rng, mix, circle, rr, poly, grad, glow, eyes, api,
  lang: () => get(def?.option ? def.id : 'app', 'lang', get('app', 'lang', 'en')), setLang: v => set(def?.option ? def.id : 'app', 'lang', v),
  ver: p => window.VER?.[p] ? p + '?v=' + window.VER[p] : p, // the website gives every file its own version number, so a browser never mixes old and new
  goto: id => go2(id), locked, locks, guest: GUEST, get state() { return state; }, get cur() { return cur; },
  async boot() {
    await heal; A.on = get('app', 'sound', true); ctl = get('app', 'ctl', 'mouse') === 'keys' ? 'keys' : 'mouse';
    $('#posters').append(...games.map((g, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'poster'; b.style.color = g.ink;
      b.innerHTML = `<canvas></canvas><span><h2>${g.name}</h2><small>${g.tag}</small></span>`;
      b.onclick = () => { wake(); sfx.tap(); location.hash = g.id; show(g.id); };
      b.onpointerenter = b.onfocus = () => { hover = i; };
      const c = b.querySelector('canvas'); pc.push({ g, cv: c, c: c.getContext('2d') }); return b;
    }));
    $('.snd').textContent = A.on ? 'Sound on' : 'Sound off'; $('.snd').onclick = toggle; WEAR.first(); SHOP.menu(); SAGA.menu(); $('#shopb').onclick = () => { wake(); sfx.tap(); SHOP.open(posters); }; ACCOUNT.boot(); GETAPP.boot(); HELLO.boot();
    $('#home').onclick = () => def?.levels && /play|pause|end/.test(state) ? levels() : home(); $('#pause').onclick = pause;
    const h = location.hash.slice(1); if (games.some(g => g.id === h)) show(h); else posters();
    BG.posters = posters; BG.sndText = () => { const m = get('app', 'lang', 'en') === 'ms'; $('.snd').textContent = A.on ? (m ? 'Bunyi hidup' : 'Sound on') : (m ? 'Bunyi mati' : 'Sound off'); }; BG.sndText();
  }
};
})();
