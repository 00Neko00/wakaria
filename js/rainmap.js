// The little map in the houses: rooms and furniture from above, with the fish, the kitten, the door, the people and the cat. Tap it to make it bigger.
BG.rainMap = ({ pets, L, F, fish, kits, cat, pal, ui }) => {
  const S = 8, X0 = -6.2, X1 = 6.2, Z0 = .4, Z1 = 14.2, w = (X1 - X0) * S, h = (Z1 - Z0) * S, R = Math.min(3, Math.max(2, devicePixelRatio || 1)) * 1.3, mk = () => { const c = document.createElement('canvas'); c.width = w * R; c.height = h * R; const g = c.getContext('2d'); g.scale(R, R); return [c, g]; };
  const [cv, g] = mk(), [base, b] = mk(), px = x => (X1 - x) * S, pz = z => (Z1 - z) * S, TAU = Math.PI * 2; cv.className = 'map'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Map'); ui.append(cv); cv.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); cv.classList.toggle('big'); };
  const rect = (c, col, r = 0) => { b.fillStyle = col; b.beginPath(); b.roundRect(px(c.x1), pz(c.z1), (c.x1 - c.x0) * S, (c.z1 - c.z0) * S, r); b.fill(); };
  rect({ x0: X0, x1: X1, z0: Z0, z1: Z1 }, '#8fc46a'); rect({ x0: -6, x1: 6, z0: 4, z1: 14 }, '#fff3d6'); rect({ x0: -2, x1: -1, z0: Z0, z1: 4 }, '#e8dcc4');
  for (const c of L.cols) if (!c.inv && c.z0 > 3.9 && c.y1 > .3 && c.y0 < 1.5 && !(c.y0 < .1 && c.y1 > 1.9 && Math.min(c.x1 - c.x0, c.z1 - c.z0) < .3) && Math.min(c.x1 - c.x0, c.z1 - c.z0) > .15) rect(c, c.y0 > .28 ? '#c9a5e8' : '#e0b887', 2);
  for (const c of L.cols) if (!c.inv && c.y0 < .1 && c.y1 > 1.9 && Math.min(c.x1 - c.x0, c.z1 - c.z0) < .3) rect({ x0: c.x0 - .05, x1: c.x1 + .05, z0: c.z0 - .05, z1: c.z1 + .05 }, '#7a4a30');
  const dot = (x, z, r, c, e = '#fff') => { g.beginPath(); g.arc(px(x), pz(z), r, 0, TAU); g.fillStyle = c; g.fill(); g.lineWidth = 1.2; g.strokeStyle = e; g.stroke(); };
  const fishy = (x, z, k) => { g.save(); g.translate(px(x), pz(z)); g.scale(k, k); for (const [c, l] of [['#fff', 3], ['#1f7fe0', 0]]) { g.fillStyle = g.strokeStyle = c; g.lineWidth = l; g.lineJoin = 'round'; g.beginPath(); g.ellipse(1, 0, 5, 3.1, 0, 0, TAU); g.moveTo(-3, 0); g.lineTo(-7, -3.2); g.lineTo(-7, 3.2); g.closePath(); if (l) g.stroke(); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(3.4, -.8, .9, 0, TAU); g.fill(); g.restore(); };
  const face = (x, z, k, c) => { g.save(); g.translate(px(x), pz(z)); g.scale(k, k); for (const [q, l] of [['#fff', 2.6], [c, 0]]) { g.fillStyle = g.strokeStyle = q; g.lineWidth = l; g.lineJoin = 'round'; g.beginPath(); g.arc(0, .6, 4, 0, TAU); g.moveTo(-4, 0); g.lineTo(-3.8, -5); g.lineTo(-.6, -3); g.moveTo(4, 0); g.lineTo(3.8, -5); g.lineTo(.6, -3); if (l) g.stroke(); g.fill(); } g.restore(); };
  let next = 0; return { el: cv, draw(t) {
    if (t < next && t > next - 1) return; next = t + .09; const pu = 1 + .16 * Math.sin(t * 5); g.drawImage(base, 0, 0, w, h);
    const home = kits.every(k => k.on), ex = L.door; g.fillStyle = home ? '#2fa84a' : '#58b070'; g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.save(); g.translate(px(ex.x), pz(ex.z - .9)); g.scale(home ? pu * 1.15 : 1, home ? pu * 1.15 : 1); g.beginPath(); g.moveTo(-5, -2); g.lineTo(5, -2); g.lineTo(0, 5); g.closePath(); g.stroke(); g.fill(); g.restore();
    for (const p of F.list) if (p.on !== false && p.b.root.parent && p.at.z > Z0) dot(p.at.x, p.at.z, 3.2, p.soft ? '#58c070' : /angry|police/.test(p.mood) ? '#e83a2c' : '#ffb400');
    dot(pal.p.x, Math.max(Z0 + .4, pal.p.z), 2.6, '#a07850');
    for (const p of pets?.list || []) if (p.st !== 'gone' && p.at.z > Z0) dot(p.at.x, p.at.z, p.k === 'cicak' ? 2 : 2.8, p.k === 'cicak' ? '#b6e04a' : /snake|guard/.test(p.k) ? '#e83a2c' : '#58c070');
    for (const k of kits) if (!k.on) face(k.p.x * k.z, k.p.z * k.z, 1.05 * pu, '#ff8a2c');
    for (const f of fish) if (!f.got) { fishy(f.p.x, f.p.z, pu * .95); if (f.p.y < -.5) { g.fillStyle = '#1c6b3a'; g.beginPath(); g.moveTo(px(f.p.x) - 4, pz(f.p.z) + 6); g.lineTo(px(f.p.x) + 4, pz(f.p.z) + 6); g.lineTo(px(f.p.x), pz(f.p.z) + 12); g.fill(); } if (f.p.y > 1.8) { g.fillStyle = '#e83a2c'; g.beginPath(); g.moveTo(px(f.p.x) - 4, pz(f.p.z) - 6); g.lineTo(px(f.p.x) + 4, pz(f.p.z) - 6); g.lineTo(px(f.p.x), pz(f.p.z) - 12); g.fill(); } }
    g.save(); g.translate(px(cat.p.x), pz(Math.max(Z0 + .5, cat.p.z))); g.rotate(-cat.yaw); g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(0, 2.4); g.lineTo(-5, 5); g.closePath(); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#2a1c0c'; g.fill(); g.restore();
  } };
};
window.RAINMAP = 1;
