// Paper Fox: endless runner through a paper-cut world. Hold in the air and the fox folds into a glider.
{
const { clamp, lerp, rand, circle, rr, poly, grad, mix } = BG;
const DAY = [['#ffe9c7', '#f7b98b', '#ee8d6c', '#c9604f', '#7c3543'], ['#d9f0e6', '#9ed6c5', '#5fb3a4', '#33877f', '#1e5358'], ['#f6d9e8', '#e3a6c8', '#bd74a8', '#874a86', '#4b2a59'], ['#fff3b8', '#f8d05f', '#eaa23c', '#bd6b2c', '#6d3a24']];
const pal = d => { const f = d / 700, i = Math.floor(f), k = clamp((f - i - .8) * 5, 0, 1), a = DAY[i % 4], b = DAY[(i + 1) % 4]; return a.map((c, j) => mix(c, b[j], k)); };
function fox(c, x, y, s, t, g, vy = 0, a = 0) { // g: 0 running .. 1 folded into a glider
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(a);
  if (g < .6) {
    const r = Math.sin(t * 17), q = Math.cos(t * 17), k = vy ? .9 : 0, leg = (px, f, col) => poly(c, [[px - 5, -20], [px + 6, -20], [px + (k ? 14 * Math.sign(px) : f * 14) + 2, 0], [px + (k ? 14 * Math.sign(px) : f * 14) - 3, 0]], col);
    leg(-17, -q, '#7c2d1c'); leg(15, -r, '#7c2d1c');
    poly(c, [[-24, -34], [-62, -52 + r * 4], [-46, -26]], '#ff8a3c'); poly(c, [[-62, -52 + r * 4], [-50, -47 + r * 3], [-46, -26], [-55, -38]], '#fff3df');
    poly(c, [[-28, -40], [20, -42], [26, -20], [-24, -16]], '#ef5b28'); poly(c, [[-28, -40], [20, -42], [-4, -27]], '#ff8a3c'); poly(c, [[-24, -16], [-4, -27], [26, -20]], '#c9431b');
    leg(-19, r, '#c9431b'); leg(17, q, '#c9431b');
    poly(c, [[14, -44], [22, -66], [32, -54]], '#c9431b'); poly(c, [[12, -40], [30, -58], [58, -34], [26, -22]], '#ff8a3c'); poly(c, [[12, -40], [26, -22], [58, -34], [32, -36]], '#fff3df'); poly(c, [[27, -54], [35, -70], [42, -47]], '#ef5b28'); circle(c, 58, -34, 3.5, '#1f1b2e'); circle(c, 37, -42, 3, '#1f1b2e');
  } else {
    c.translate(0, -30); poly(c, [[-46, -20], [56, 0], [-30, 4]], '#ff8a3c'); poly(c, [[-30, 4], [56, 0], [-22, 24]], '#c9431b'); poly(c, [[-46, -20], [-30, 4], [-52, 6]], '#fff3df'); poly(c, [[-12, -13], [-4, -30], [6, -10]], '#ef5b28'); poly(c, [[56, 0], [36, -4], [34, 3]], '#fff3df'); circle(c, 25, -5, 2.8, '#1f1b2e');
  }
  c.restore();
}
function back(c, w, h, gy, cam, d, t) {
  const p = pal(d), u = h / 700; c.fillStyle = p[0]; c.fillRect(0, 0, w, h);
  const sx = w * .7, sy = gy - 330 * u; circle(c, sx + 5, sy + 7, 72 * u, 'rgba(60,20,30,.13)'); circle(c, sx, sy, 72 * u, '#fffaf0'); circle(c, sx, sy, 54 * u, mix('#ffffff', '#ffc832', .35));
  for (let i = 0; i < 5; i++) { const x = ((i * 290 - cam * .06 + 4000 * 290) % (w + 340)) - 170, y = gy - (430 + 70 * Math.sin(i * 4)) * u; for (const [o, f] of [[6, 'rgba(60,20,30,.12)'], [0, '#fffdf6']]) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y + o, 130 * u, 26 * u, 13 * u); c.roundRect(x + 28 * u, y - 18 * u + o, 66 * u, 40 * u, 20 * u); c.fill(); } }
  const layer = (sp, b, a, f, col, tr) => { const off = cam * sp, st = 24, x0 = -(off % st) - st; const pts = [[-30, h]]; for (let x = x0; x < w + 2 * st; x += st) { const q = (x + off) / u; pts.push([x, gy - (b + a * Math.sin(q * f) + a * .5 * Math.sin(q * f * 2.3 + 1)) * u]); } pts.push([w + 30, h]); c.save(); c.translate(0, -7); poly(c, pts, 'rgba(50,15,30,.13)'); c.restore(); poly(c, pts, col);
    if (tr) { const n = Math.floor(off / (tr * u)); for (let i = n; i < n + w / (tr * u) + 2; i++) { const x = i * tr * u - off, q = (x + off) / u, y = gy - (b + a * Math.sin(q * f) + a * .5 * Math.sin(q * f * 2.3 + 1)) * u + 6, s = (.7 + .5 * Math.abs(Math.sin(i * 7.1))) * u; if (i % 3) { poly(c, [[x - 24 * s, y], [x, y - 92 * s], [x, y]], mix(col.startsWith('rgb') ? hex(col) : col, '#ffffff', .16)); poly(c, [[x, y - 92 * s], [x + 24 * s, y], [x, y]], mix(col.startsWith('rgb') ? hex(col) : col, '#000000', .12)); } else { c.fillStyle = mix(hex(col), '#000000', .1); c.fillRect(x - 3 * s, y - 50 * s, 6 * s, 52 * s); circle(c, x, y - 66 * s, 27 * s, mix(hex(col), '#ffffff', .14)); } } } };
  layer(.12, 170, 60, .0042, p[1]); layer(.25, 95, 38, .006, p[2], 95); layer(.45, 26, 22, .009, p[3], 170); return p;
}
const hex = c => c[0] === '#' ? c : '#' + c.match(/\d+/g).map(n => (+n).toString(16).padStart(2, '0')).join('');
function thing(c, o, t) { // o.y is the ground below it
  c.save(); c.translate(o.x, o.y);
  if (o.k === 'pencil') { const h = o.h; c.fillStyle = 'rgba(50,15,30,.18)'; c.fillRect(-11, -h + 6, 30, h - 6); c.fillStyle = '#2f9fd0'; c.fillRect(-15, -h + 20, 10, h - 20); c.fillStyle = '#54bde8'; c.fillRect(-5, -h + 20, 10, h - 20); c.fillStyle = '#227fa9'; c.fillRect(5, -h + 20, 10, h - 20); poly(c, [[-15, -h + 20], [0, -h - 8], [15, -h + 20]], '#f3cf9f'); poly(c, [[-5, -h + 1], [0, -h - 8], [5, -h + 1]], '#1f1b2e'); }
  else if (o.k === 'cut') { const a = .28 + .24 * Math.sin(t * 5 + o.x); for (const s of [-1, 1]) { c.save(); c.translate(0, -22); c.rotate(s * a); poly(c, [[-5, 0], [0, -50], [6, 0]], s > 0 ? '#eef3f7' : '#c3d0da'); c.strokeStyle = '#e8486a'; c.lineWidth = 6; c.beginPath(); c.arc(0, 13, 9, 0, 7); c.stroke(); c.restore(); } circle(c, 0, -22, 4, '#1f1b2e'); }
  else if (o.k === 'ink') { c.fillStyle = '#1f1b2e'; c.beginPath(); c.ellipse(0, 1, o.w / 2, 8, 0, 0, 7); c.fill(); circle(c, -o.w * .2, -3 - Math.abs(Math.sin(t * 3 + o.x)) * 12, 5, '#1f1b2e'); circle(c, o.w * .18, -2 - Math.abs(Math.sin(t * 4 + o.x)) * 8, 4, '#1f1b2e'); c.fillStyle = '#fff'; c.fillRect(-o.w * .25, -3, 14, 3); }
  else if (o.k === 'pad') { const q = o.hit ? 6 : 0; poly(c, [[-26, 0], [-26, -18 + q], [26, -18 + q], [26, 0]], '#e8486a'); poly(c, [[-26, -18 + q], [-15, -26 + q], [37, -26 + q], [26, -18 + q]], '#ff8aa0'); poly(c, [[26, 0], [26, -18 + q], [37, -26 + q], [37, -8]], '#b8304f'); poly(c, [[-10, -5], [0, -15 + q], [10, -5]], '#fff'); }
  else if (o.k === 'star' || o.k === 'heart') { const b = Math.sin(t * 4 + o.x * .02) * 4; c.translate(0, b); c.scale(Math.cos(t * 3 + o.x * .01) * .35 + .75, 1); if (o.k === 'star') { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 17, a = i * Math.PI / 5 - Math.PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } c.save(); c.translate(3, 4); poly(c, p, 'rgba(50,15,30,.2)'); c.restore(); poly(c, p, '#ffc21f'); poly(c, [p[0], p[1], [0, 0], p[9]], '#ffe58a'); poly(c, [p[4], p[5], [0, 0], p[3]], '#e09a10'); } else { poly(c, [[0, 18], [-20, -4], [-12, -16], [0, -7], [12, -16], [20, -4]], '#e8486a'); poly(c, [[0, 18], [-20, -4], [0, -7]], '#ff7a92'); } }
  c.restore();
}
BG.add({
  id: 'paper-fox', ctl: { mouse: 'Click to jump. Keep holding to glide.', keys: 'Press Space or the Up arrow to jump. Keep holding to glide.' }, wide: 1, name: 'Paper Fox', ink: '#4a1f24', tag: 'Run, jump and fold into a glider',
  goal: 'Run as far as you can through a paper world. Hold in the air to fold into a glider.', fmt: n => n.toLocaleString('en'),
  pc: 'Space, Up or click to jump. Keep holding to glide.', phone: 'Tap to jump. Keep holding to glide.',
  music: { bpm: 124, root: 62, chords: [0, 7, 9, 5], scale: [0, 2, 4, 7, 9], seed: 21, wave: 'triangle', v: .05, drum: 1 },
  poster(c, w, h, t) { const gy = h * .7, p = back(c, w, h, gy, t * 60, 0, t); c.fillStyle = p[4]; c.fillRect(0, gy, w, h); c.fillStyle = '#fff3df'; c.fillRect(0, gy, w, 6); c.fillStyle = grad(c, h * .55, h, '#ffe9c700', '#ffe9c7ee', '#ffe9c7'); c.fillRect(0, h * .55, w, h); const s = Math.min(w / 190, h / 250) * 1.15; thing(c, { k: 'star', x: w * .78, y: h * .3 }, t); fox(c, w * .46, gy - 30 * s - Math.sin(t * 2) * 5, s, t, 0, 1, -.16); },
  create(api) {
    let W = api.W, H = api.H, s = 1, gy = 0, px = 0, d = 0, cam = 0, y = 0, vy = 0, on = true, hold = false, g = 0, t = 0, coy = 0, buf = 0, hp = 3, inv = 0, stars = 0, shake = 0, camY = 0, tilt = 0, first = true, combo = 0, next = 0, ly = 0, over = false, sq = 0;
    const seg = [], ob = [], ps = new BG.Parts(), size = (w, h) => { W = w; H = h; s = Math.min(H / 640, W / 560); gy = H * (H > W ? .64 : .74); px = W * (H > W ? .24 : .25) / s; }; size(W, H);
    const spd = () => Math.min(W < H ? 500 : 610, 310 + d * .022 * 6);
    const ground = (w, y) => { seg.push({ x: next, w, y }); next += w; ly = y; };
    const arc = (x, y0, n, hgt, wd) => { for (let i = 0; i < n; i++) { const k = i / (n - 1 || 1); ob.push({ k: 'star', x: x + (k - .5) * wd, y: y0 - 38 - hgt * 4 * k * (1 - k) }); } };
    function chunk() { // every chunk can be cleared at the current speed
      const v = spd(), hard = clamp(next / 14000, 0, 1), r = Math.random(), a = next, jump = v * .69;
      const step = clamp(ly + rand(-62, 62), -110, 60);
      if (r < .24) { ground(v * 1.7, step); const n = Math.random() < hard * .5 ? 2 : 1; for (let i = 0; i < n; i++) ob.push({ k: 'pencil', x: a + v * .95 + i * 34, y: ly, h: rand(42, 62), r: 14 }); arc(a + v * .95, ly, 5, 112, jump * .9); }
      else if (r < .42) { ground(v * 1.7, step); ob.push({ k: 'cut', x: a + v * .95, y: ly, h: 56, r: 17 }); if (Math.random() < hard) ob.push({ k: 'cut', x: a + v * .95 + 46, y: ly, h: 56, r: 17 }); arc(a + v * .95, ly, 3, 118, jump * .5); }
      else if (r < .58) { ground(v * .9, step); next += v * lerp(.36, .5, hard); ground(v * .9, clamp(ly + rand(-30, 40), -110, 60)); arc(a + v * 1.1, ly, 4, 95, jump * .8); }
      else if (r < .72) { ground(v * .8, step); const gap = v * lerp(.95, 1.25, hard); for (let i = 0; i < 6; i++) ob.push({ k: 'star', x: next + gap * (i + .5) / 6, y: ly - 120 + i * 9 }); next += gap; ground(v * 1.1, clamp(ly + 30, -110, 60)); if (first) { first = false; ob.push({ k: 'tip', x: a, y: 0 }); } }
      else if (r < .84) { ground(v * 1.75, step); const w = 70 + hard * 70; ob.push({ k: 'ink', x: a + v * .95, y: ly, w, h: 10, r: w * .42 }); arc(a + v * .95, ly, 4, 100, jump * .7); }
      else { ground(v * .9, step); ob.push({ k: 'pad', x: a + v * .62, y: ly }); for (let i = 0; i < 7; i++) ob.push({ k: 'star', x: a + v * .85 + i * 52, y: ly - 215 - 26 * Math.sin(i / 6 * 3.1) }); const gap = v * lerp(.5, .9, hard); next += gap; ground(v * 1.2, clamp(ly + 20, -110, 60)); if (hp < 3 && Math.random() < .6) ob.push({ k: 'heart', x: a + v * 1.4, y: ly - 150 }); }
    }
    ground(1500, 0); arc(900, 0, 4, 0, 150);
    const at = x => { let b = null; for (const q of seg) if (x > q.x - 8 && x < q.x + q.w + 8) if (!b || q.y < b.y) b = q; return b; };
    const jump = () => { vy = -655; on = false; coy = buf = 0; sq = -.2; api.tone(330, .16, { type: 'triangle', v: .16, to: 640 }); ps.burst(px + cam, y, 6, '#fff3df', 90, { sq: 1 }); };
    const hurt = fall => { if (inv > 0 && !fall || over) return; hp--; inv = 1.8; shake = 8; combo = 0; api.sfx.hurt(); ps.burst(px + cam, y - 30, 18, ['#ff8a3c', '#fff3df', '#c9431b'], 260, { sq: 1, g: 500 }); if (hp <= 0) { over = true; vy = -400; const sc = Math.floor(d / 10) + stars * 5; api.end({ win: false, title: 'Crumpled!', score: sc, text: `${Math.floor(d / 10)} metres and ${stars} stars.` }); } };
    return {
      dbg: { get s() { return { d, y, vy, on, hp, stars, cam }; }, ob, seg, px: () => px, at, spd },
      ctl() { hold = false; },
      resize: size, down() { hold = true; buf = .13; }, up() { hold = false; }, key(k, dn) { if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') { hold = dn; if (dn) buf = .13; } },
      update(dt) {
        t += dt; const n = Math.ceil(dt / .0125); for (let i = 0; i < n; i++) this.step(dt / n); ps.update(dt);
        api.hud([['Distance', Math.floor(d / 10) + ' m'], ['Stars', stars], ['Lives', hp]]);
      },
      step(dt) {
        const v = spd(); d += v * dt; cam += v * dt; while (next < cam + W / s + 900) chunk(); while (seg.length && seg[0].x + seg[0].w < cam - 200) seg.shift(); for (let i = ob.length; i--;) if (ob[i].x < cam - 200) ob.splice(i, 1);
        buf -= dt; coy -= dt; inv -= dt; shake = Math.max(0, shake - dt * 20); sq = lerp(sq, 0, dt * 10); if (buf > 0 && (on || coy > 0)) jump();
        const gl = !on && hold && vy > -90; g = lerp(g, gl ? 1 : 0, 1 - Math.exp(-dt * 18)); vy += (vy < 0 && !hold ? 2900 : 1900) * dt; if (gl) vy = Math.min(vy, 105); const x = px + cam, was = y; y += vy * dt;
        const q = at(x); on = false; if (q && vy >= 0 && was <= q.y + 26 && y >= q.y) { if (vy > 260) { sq = .22; ps.burst(x, q.y, 4, '#fff3df', 70, { sq: 1 }); } y = q.y; vy = 0; on = true; coy = .09; } else if (q && y > q.y + 26 && y < q.y + 240) { hurt(true); y = q.y - 4; vy = -430; }
        if (y > 330) { hurt(true); if (!over) { const z = seg.find(z => z.x > x) || seg[seg.length - 1]; cam = z.x + 40 - px; y = z.y - 190; vy = 0; inv = 2; } }
        tilt = lerp(tilt, on ? 0 : clamp(vy / 1500, -.35, .4), dt * 10);
        for (const o of ob) { if (o.off) continue; const dx = o.x - x, my = y - 30; if (o.k === 'star' || o.k === 'heart') { if (Math.abs(dx - 8) < 44 && Math.abs(o.y - my) < 46) { o.off = 1; if (o.k === 'heart') { hp = Math.min(3, hp + 1); api.sfx.good(); } else { stars++; combo = (combo + 1) % 12; api.tone(660 * 2 ** ([0, 2, 4, 7, 9][combo % 5] / 12 + Math.floor(combo / 5)), .12, { type: 'triangle', v: .13 }); } ps.burst(o.x, o.y, 7, o.k === 'star' ? ['#ffc21f', '#fff'] : ['#e8486a', '#fff'], 150); } }
          else if (o.k === 'pad') { if (Math.abs(dx) < 36 && y > o.y - 26 && vy >= 0) { o.hit = 1; vy = -960; on = false; coy = 0; hold = hold; api.tone(260, .3, { type: 'triangle', v: .2, to: 900 }); } }
          else if (o.k === 'tip') { if (dx < 380) { o.off = 1; api.toast('Big gap ahead: jump, then keep holding to glide', 2600); } }
          else if (Math.abs(dx - 4) < o.r + 15 && y > o.y - o.h + 8 && y < o.y + 20) hurt(); }
        for (let i = ob.length; i--;) if (ob[i].off) ob.splice(i, 1); camY = lerp(camY, clamp((y + 60) * .45, -190, 40), dt * 4);
      },
      idle(dt) { t += dt; vy += 1500 * dt; y += vy * dt; tilt += dt * 5; ps.update(dt); },
      draw(c) {
        const G0 = gy - camY * s; c.save(); if (shake && !api.calm) c.translate(rand(-shake, shake), rand(-shake, shake)); const p = back(c, W, H, G0 + 20 * s, cam * s, d, t);
        c.translate(0, G0); c.scale(s, s); c.translate(-cam, 0); const bot = (H - G0) / s + 60;
        for (const q of seg) { if (q.x > cam + W / s + 60) break; c.fillStyle = 'rgba(50,15,30,.2)'; c.fillRect(q.x - 9, q.y - 9, q.w + 18, bot); c.fillStyle = p[4]; c.fillRect(q.x, q.y, q.w, bot); c.fillStyle = '#fff3df'; c.beginPath(); c.moveTo(q.x - 3, q.y - 3); c.lineTo(q.x + q.w + 3, q.y - 3); c.lineTo(q.x + q.w + 3, q.y + 12); for (let x = q.x + q.w - 8; x > q.x - 3; x -= 17) c.lineTo(x, q.y + (Math.round(x / 17) % 2 ? 9 : 17)); c.lineTo(q.x - 3, q.y + 12); c.fill(); }
        for (const o of ob) if (o.k !== 'tip' && o.x < cam + W / s + 80) thing(c, o, t);
        const x = px + cam, q = at(x); if (q && y < q.y + 4) { c.fillStyle = 'rgba(30,10,20,.25)'; c.beginPath(); c.ellipse(x, q.y + 3, 34 * clamp(1 - (q.y - y) / 320, .3, 1), 5, 0, 0, 7); c.fill(); }
        if (!(inv > 0 && Math.floor(t * 12) % 2)) { c.save(); c.translate(x, y); c.scale(1 + sq, 1 - sq); fox(c, 0, 0, 1, t, g, on ? 0 : 1, tilt); c.restore(); } ps.draw(c); c.restore();
        c.fillStyle = mix(hex(p[4]), '#000000', .35); for (let i = 0; i < 14; i++) { const k = 190, a = ((i * k - cam * s * 1.35) % (14 * k) + 14 * k) % (14 * k) - k; if (a < W + 60) poly(c, [[a, H + 4], [a + 12, H - 44 - i % 3 * 22], [a + 28, H + 4], [a + 40, H - 30], [a + 58, H + 4]], c.fillStyle); }
      }
    };
  }
});
}
