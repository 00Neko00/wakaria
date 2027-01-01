// Pop Parade: baby axolotls float up in bubbles. Matching bubbles drift together, so wait for a cluster, then pop the chain.
{
const { clamp, lerp, rand, pick, circle, rr, poly, grad } = BG;
const C = [{ b: '#ff7fa5', k: '#ffc2d4', d: '#d9416f' }, { b: '#37b6e6', k: '#b5e8fa', d: '#1b7fb0' }, { b: '#ffb52e', k: '#ffe6a3', d: '#d07f06' }, { b: '#8bc53f', k: '#d6f0a8', d: '#56891b' }];
function baby(c, x, y, s, k, t, happy) { // axolotl with its own hat, so colour is never the only clue
  const q = C[k]; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.strokeStyle = q.d; c.lineWidth = 3.5;
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -.75 + i * .55 + Math.sin(t * 4 + i) * .1; c.beginPath(); c.moveTo(d * 13, -2 + i * 3); c.lineTo(d * (13 + Math.cos(a) * 11), -2 + i * 3 + Math.sin(a) * 11); c.stroke(); }
  c.fillStyle = q.d; c.beginPath(); c.ellipse(0, 15, 9, 8, 0, 0, 7); c.fill(); c.fillStyle = q.k; c.beginPath(); c.ellipse(0, 14, 8, 8, 0, 0, 7); c.fill();
  c.fillStyle = q.k; c.beginPath(); c.ellipse(0, 0, 17, 13.5, 0, 0, 7); c.fill(); circle(c, -10, 4, 3, q.b); circle(c, 10, 4, 3, q.b); circle(c, -7, -1, 2.7, '#1f1b2e'); circle(c, 7, -1, 2.7, '#1f1b2e'); circle(c, -6.2, -2, 1, '#fff'); circle(c, 7.800, -2, 1, '#fff');
  c.strokeStyle = '#1f1b2e'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 2, happy ? 5 : 3.2, .3, 2.84); c.stroke();
  if (k === 0) { poly(c, [[0, -13], [-10, -20], [-10, -7]], '#d9416f'); poly(c, [[0, -13], [10, -20], [10, -7]], '#d9416f'); circle(c, 0, -13, 3.2, '#fff'); }
  else if (k === 1) { c.fillStyle = '#1b7fb0'; c.beginPath(); c.arc(0, -10, 10, Math.PI, 0); c.fill(); rr(c, -11, -12, 26, 4, 2, '#fff'); }
  else if (k === 2) { poly(c, [[-10, -10], [-12, -23], [-5, -17], [0, -25], [5, -17], [12, -23], [10, -10]], '#e8642c'); }
  else { c.fillStyle = '#56891b'; for (const a of [-.9, .9]) { c.save(); c.translate(0, -12); c.rotate(a); c.beginPath(); c.ellipse(0, -7, 4, 8, 0, 0, 7); c.fill(); c.restore(); } }
  c.restore();
}
function bubble(c, b, t) {
  const { x, y, r } = b, w = 1 + Math.sin(t * 3 + b.p) * .03; c.save(); c.translate(x, y); c.scale(w, 2 - w);
  if (b.k === 'thorn') { c.fillStyle = '#4a3558'; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + t * .5; c.beginPath(); c.moveTo(Math.cos(a - .22) * r * .8, Math.sin(a - .22) * r * .8); c.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); c.lineTo(Math.cos(a + .22) * r * .8, Math.sin(a + .22) * r * .8); c.fill(); } circle(c, 0, 0, r * .86, '#6b4c80'); BG.eyes(c, 0, -r * .08, r * .3, r * .2); c.strokeStyle = '#2b1c38'; c.lineWidth = r * .09; c.beginPath(); c.moveTo(-r * .55, -r * .45); c.lineTo(-r * .12, -r * .27); c.moveTo(r * .55, -r * .45); c.lineTo(r * .12, -r * .27); c.moveTo(-r * .22, r * .38); c.lineTo(r * .22, r * .38); c.stroke(); c.restore(); return; }
  if (b.k === 'star') { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i * 1.5708 + t, (i + 1.03) * 1.5708 + t); c.fillStyle = C[i].b; c.fill(); } circle(c, 0, 0, r * .82, '#fffbe8'); const p = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.571, l = r * (i % 2 ? .28 : .62); p.push([Math.cos(a) * l, Math.sin(a) * l]); } poly(c, p, '#ffb52e'); }
  else { const q = C[b.k]; circle(c, 0, 0, r, q.b); circle(c, 0, 0, r * .89, 'rgba(255,255,255,.42)'); baby(c, 0, r * .04, r / 31, b.k, t + b.p); }
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-r * .5, -r * .58, r * .24, r * .12, -.75, 0, 7); c.fill(); circle(c, -r * .74, -r * .24, r * .06, '#fff'); c.restore();
}
function garden(c, w, h, t) {
  c.fillStyle = grad(c, 0, h, '#fff3a6', '#ffd0c2', '#ffa9b8'); c.fillRect(0, 0, w, h); const u = Math.min(w / 700, h / 600) + .25, g = h * .83;
  circle(c, w * .18, h * .2, 58 * u, '#fffbe0'); for (let i = 0; i < 4; i++) { const x = (i * 330 * u + t * 9) % (w + 260 * u) - 130 * u, y = h * (.12 + .13 * (i % 3)); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x, y, 74 * u, 17 * u, 0, 0, 7); c.ellipse(x - 14 * u, y - 14 * u, 32 * u, 22 * u, 0, 0, 7); c.fill(); }
  c.fillStyle = '#f78fa2'; c.beginPath(); c.moveTo(0, g); for (let x = 0; x <= w + 30; x += 30) c.lineTo(x, g - (62 + 34 * Math.sin(x / u * .008 + 1)) * u); c.lineTo(w, g); c.fill();
  c.fillStyle = '#56b98f'; c.beginPath(); c.moveTo(0, g + 5); for (let x = 0; x <= w + 30; x += 30) c.lineTo(x, g - (20 + 15 * Math.sin(x / u * .013)) * u); c.lineTo(w, g + 5); c.fill();
  c.fillStyle = grad(c, g, h, '#35b8c4', '#127f9b'); c.fillRect(0, g, w, h); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 9; i++) c.fillRect((i * 173 + Math.sin(t + i) * 14) % w, g + 8 + i * 37 % Math.max(20, h - g - 10), 46 * u, 3);
  for (let i = 0; i < w / (150 * u); i++) { const x = (i + .5) * 150 * u, y = g + (h - g) * (.42 + .3 * (i % 2)); c.fillStyle = '#2f9a6c'; c.beginPath(); c.ellipse(x, y, 38 * u, 11 * u, 0, .3, 6); c.lineTo(x, y); c.fill(); if (i % 2) { for (const a of [-.7, 0, .7]) { c.save(); c.translate(x, y - 2); c.rotate(a); c.fillStyle = a ? '#ff8fb0' : '#ffc2d4'; c.beginPath(); c.ellipse(0, -13 * u, 7 * u, 14 * u, 0, 0, 7); c.fill(); c.restore(); } } }
}
BG.add({
  id: 'pop-parade', name: 'Pop Parade', ink: '#4b1836', tag: 'Pop bubbles and free the baby axolotls',
  goal: 'Matching bubbles float together. Wait for a group, then pop one to pop them all. Do not let them reach the top.',
  pc: 'Click a bubble to pop it. Do not click the purple thorn balls.', phone: 'Tap a bubble to pop it. Do not tap the purple thorn balls.',
  music: { bpm: 116, root: 65, chords: [0, 7, 5, 9], scale: [0, 2, 4, 7, 9], seed: 61, wave: 'triangle', v: .05 },
  poster(c, w, h, t) { garden(c, w, h, t); const s = Math.min(w / 520, h / 260), L = [[.42, .3, 0, 44], [.57, .22, 0, 34], [.55, .52, 0, 38], [.74, .4, 1, 48], [.9, .25, 2, 40], [.9, .66, 3, 36], [.27, .2, 3, 32], [.1, .38, 2, 40]]; L.forEach(([x, y, k, r], i) => bubble(c, { x: w * x, y: h * y + Math.sin(t * 1.3 + i) * 7, r: r * s, k, p: i }, t)); c.fillStyle = grad(c, h * .52, h, '#ffd0c200', '#ffd0c2ee', '#ffd0c2'); c.fillRect(0, h * .52, w, h * .48); },
  create(api) {
    let W, H, u, t = 0, sp = .3, score = 0, hp = 5, freed = 0, best = 0, shake = 0, over = false, tip = 0; const bs = [], rings = [], down = [], pops = [], ps = new BG.Parts(), chains = [];
    const size = (w, h) => { const ow = W, oh = H; W = w; H = h; u = clamp(Math.sqrt(W * H) / 620, .82, 1.45); if (ow) for (const b of bs) { b.x *= W / ow; b.y *= H / oh; } }; size(api.W, api.H);
    const birth = () => { const q = Math.random(), k = t > 18 && q < .09 ? 'thorn' : t > 10 && q < .125 ? 'star' : Math.floor(rand(t < 25 ? 3 : 4)), r = (k === 'thorn' ? 27 : rand(27, 40)) * u; bs.push({ x: rand(r + 6, W - r - 6), y: H + r, r, k, p: rand(6.283), vx: 0, vy: 0 }); };
    const lose = (x, y, m) => { hp--; shake = 7; api.sfx.hurt(); if (m) pops.push({ x, y, t: 0, s: m, z: 22 }); if (hp <= 0 && !over) { over = true; api.end({ win: false, title: 'Parade over', score, wait: 900, text: `You freed ${freed} babies. Longest chain: ${best}.` }); } };
    const burst = (b, ch) => { if (b.dead) return; b.dead = true; ch.n++; const n = ch.n, col = b.k === 'star' ? C.map(q => q.b) : b.k === 'thorn' ? ['#6b4c80', '#fff'] : [C[b.k].b, '#fff']; ps.burst(b.x, b.y, 12, col, 210 * u, { g: 260 }); rings.push({ x: b.x, y: b.y, r: b.r, t: 0, col: col[0] }); score += b.k === 'thorn' ? 50 : 10 * n; ch.pts += b.k === 'thorn' ? 50 : 10 * n; ch.x = b.x; ch.y = b.y; ch.t = 0; api.tone(420 * 2 ** (Math.min(n, 18) / 12), .1, { type: 'sine', v: .22, to: 840 * 2 ** (Math.min(n, 18) / 12) }); api.noise(.04, { v: .1, f: 3000 });
      if (typeof b.k === 'number') { freed++; down.push({ x: b.x, y: b.y, k: b.k, s: b.r / 31, p: rand(6) }); }
      for (const o of bs) { if (o.dead || o.fuse) continue; const d = Math.hypot(o.x - b.x, o.y - b.y) - o.r - b.r, m = b.k === 'star'; if (m ? d < 105 * u && o.k !== 'star' : (o.k === b.k || o.k === 'star' || o.k === 'thorn' && n >= 3) && d < 22 * u) { o.fuse = .085; o.ch = ch; } else if (d < 60 * u) { const a = Math.atan2(o.y - b.y, o.x - b.x); o.vx += Math.cos(a) * 55 * u; o.vy += Math.sin(a) * 40 * u; } } };
    return {
      dbg: { bs, get s() { return { t, score, hp, freed, best }; } }, resize: size,
      down(p) { if (over) return; let b = null, m = 1e9; for (const o of bs) { if (o.dead || o.fuse) continue; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < o.r + (p.touch ? 12 : 5) && d - (o.k === 'thorn' ? 0 : 14) < m) { m = d - (o.k === 'thorn' ? 0 : 14); b = o; } } if (!b) { rings.push({ x: p.x, y: p.y, r: 5, t: .15, col: '#ffffff' }); return; } if (b.k === 'thorn') { b.dead = true; ps.burst(b.x, b.y, 14, ['#6b4c80', '#4a3558'], 230); lose(b.x, b.y, 'Ouch!'); return; } const ch = { n: 0, pts: 0, t: 0 }; chains.push(ch); burst(b, ch); },
      update(dt) {
        t += dt; sp -= dt; shake = Math.max(0, shake - dt * 20); if (!tip && t > .5) { tip = 1; api.toast('Wait for matching bubbles to meet, then pop!', 2800); }
        if (sp <= 0 && !over) { const area = clamp(Math.sqrt(W * H) / 620 / u, 1, 1.5); sp = Math.max(.24, .8 - t * .005) / area; birth(); }
        const rise = (38 + Math.min(78, t * .42)) * u * clamp(H / 700, .75, 1.2);
        for (const b of bs) { if (b.fuse) { b.fuse -= dt; if (b.fuse <= 0) { b.fuse = 0; burst(b, b.ch); } continue; } let ax = 0, ay = 0; for (const o of bs) { if (o === b || o.dead) continue; const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1, g = d - o.r - b.r; if (g < 0) { ax += dx / d * g * 9; ay += dy / d * g * 9; } else if (o.k === b.k && typeof b.k === 'number' && g < 150 * u && g > 2) { ax += dx / d * 46 * u; ay += dy / d * 24 * u; } } b.vx = lerp(b.vx + ax * dt, 0, dt * 1.6); b.vy = lerp(b.vy + ay * dt, 0, dt * 1.6); b.x += (b.vx + Math.sin(t + b.p) * 9 * u) * dt; b.y += (b.vy - rise) * dt; b.x = clamp(b.x, b.r, W - b.r); if (b.y < 62 - b.r * .2 && !b.dead) { b.dead = true; if (typeof b.k === 'number') lose(b.x, 100, 'Got away'); } }
        for (let i = bs.length; i--;) if (bs[i].dead) bs.splice(i, 1);
        for (let i = chains.length; i--;) { const q = chains[i]; q.t += dt; if (q.t > .22) { best = Math.max(best, q.n); if (q.n > 2) { pops.push({ x: q.x, y: q.y, t: 0, s: `${q.n} pop!  +${q.pts}`, z: Math.min(48, 24 + q.n * 2.4) }); if (q.n >= 6) api.sfx.good(); } chains.splice(i, 1); } }
        this.idle(dt); api.hud([['Score', score.toLocaleString('en')], ['Freed', freed], ['Hearts', hp]]);
      },
      idle(dt) { if (over) t += dt; ps.update(dt); for (const r of rings) r.t += dt; while (rings[0]?.t > .35) rings.shift(); for (const p of pops) p.t += dt; for (let i = pops.length; i--;) if (pops[i].t > 1.1) pops.splice(i, 1); for (const d of down) { d.y += 75 * u * dt; d.x += Math.sin(t * 2 + d.p) * 28 * dt; if (d.y > H * .89) { d.gone = true; ps.burst(d.x, d.y, 7, ['#fff', '#8fe3ea'], 110, { g: 330 }); } } for (let i = down.length; i--;) if (down[i].gone) down.splice(i, 1); },
      draw(c) {
        c.save(); if (shake && !api.calm) c.translate(rand(-shake, shake), rand(-shake, shake)); garden(c, W, H, t);
        c.setLineDash([12, 10]); c.strokeStyle = 'rgba(217,65,111,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 62); c.lineTo(W, 62); c.stroke(); c.setLineDash([]);
        for (const d of down) { const y = d.y - 34 * d.s; c.strokeStyle = '#4b1836'; c.lineWidth = 2; c.beginPath(); c.moveTo(d.x, d.y - 8); c.lineTo(d.x, y - 18 * d.s); c.stroke(); c.fillStyle = C[d.k].d; c.beginPath(); c.arc(d.x, y, 24 * d.s, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(d.x, y, 8 * d.s, 24 * d.s, 0, Math.PI, 0); c.fill(); baby(c, d.x, d.y, d.s * .85, d.k, t, true); }
        for (const b of bs) bubble(c, b, t); for (const r of rings) { c.globalAlpha = 1 - r.t / .35; c.strokeStyle = r.col; c.lineWidth = 6 * (1 - r.t / .35) + 1; c.beginPath(); c.arc(r.x, r.y, r.r + r.t * 110 * u, 0, 7); c.stroke(); c.globalAlpha = 1; } ps.draw(c); c.restore();
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const p of pops) { c.globalAlpha = clamp(2.4 - p.t * 2.2, 0, 1); c.font = `400 ${p.z}px "Bowlby One","Arial Black",sans-serif`; const hw = c.measureText(p.s).width / 2 + 8, x = clamp(p.x, hw, Math.max(hw, W - hw)); c.lineWidth = 9; c.strokeStyle = '#fff'; c.strokeText(p.s, x, p.y - p.t * 40); c.fillStyle = '#4b1836'; c.fillText(p.s, x, p.y - p.t * 40); } c.globalAlpha = 1;
      }
    };
  }
});
}
