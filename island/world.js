/* The land: height, rivers, and where people would choose to live. */
{
const I = globalThis.Isle, N = I.N = 180;
const at = (x, y) => y * N + x;
function noise(R) { // smooth value noise
  const S = 64, g = Float32Array.from({ length: S * S }, () => R() * 2 - 1);
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, c = y - j, u = a * a * (3 - 2 * a), v = c * c * (3 - 2 * c), q = (m, n) => g[(n & 63) * S + (m & 63)];
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
}
I.noise = noise;
const fbm = (n, x, y, o) => { let s = 0, a = 1, t = 0; for (let i = 0; i < o; i++) { s += a * n(x, y); t += a; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; a *= .5; } return s / t; };
class Heap { constructor() { this.a = []; } get size() { return this.a.length; }
  push(k, v) { const a = this.a; a.push([k, v]); let i = a.length - 1; while (i) { const p = i - 1 >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, r = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[c], a[i]] = [a[i], a[c]]; i = c; } } return r; } }
const D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const flow = (p, k) => p.length < 3 ? p : k ? flow(p.slice(0, 1).concat(p.slice(0, -1).flatMap((a, i) => { const c = p[i + 1]; return [[a[0] * .75 + c[0] * .25, a[1] * .75 + c[1] * .25], [a[0] * .25 + c[0] * .75, a[1] * .25 + c[1] * .75]]; }), p.slice(-1)), k - 1) : p;

I.makeLand = function (R) {
  const n1 = noise(R), n2 = noise(R), n3 = noise(R), ang = R() * Math.PI, ca = Math.cos(ang), sa = Math.sin(ang), sq = .72 + R() * .14, bend = (R() - .5) * .9;
  const h = new Float32Array(N * N), lobe = [R() * 6.28, R() * 6.28];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = (x / N - .5) * 2, Y = (y / N - .5) * 2, wx = X + .22 * fbm(n1, x / 26 + 5, y / 26, 3), wy = Y + .22 * fbm(n1, x / 26, y / 26 + 40, 3);
    let u = wx * ca + wy * sa, v = -wx * sa + wy * ca; v += bend * (u * u - .25);
    const th = Math.atan2(v, u), d = Math.hypot(u / 1.02, v / sq) * (1 + .1 * Math.sin(3 * th + lobe[0]) + .07 * Math.sin(5 * th + lobe[1]));
    const edge = Math.min(1, 1.12 - Math.max(Math.abs(X), Math.abs(Y))) ; // keep clear of the frame
    const ridge = Math.exp(-((v + .12 * n2(u * 3 + 9, 2)) ** 2) / .045) * Math.max(0, 1 - (u * 1.05) ** 2);
    h[at(x, y)] = .74 - d * 1.08 + .34 * fbm(n2, x / 24, y / 24, 5) + .5 * ridge * (.75 + .5 * fbm(n3, x / 13, y / 13, 3)) - Math.max(0, .28 - edge) * 5;
  }
  const s = Float32Array.from(h).sort(), sea = s[Math.floor(N * N * .655)], top = s[N * N - 6];
  for (let i = 0; i < h.length; i++) { const v = (h[i] - sea) / (h[i] > sea ? top - sea : .9); h[i] = v > 0 ? .012 + .988 * v ** 1.25 : v; }
  /* one island: sink every other scrap of land */
  const lab = new Int32Array(N * N).fill(-1); let best = -1, bs = 0, k = 0;
  for (let i = 0; i < h.length; i++) if (h[i] > 0 && lab[i] < 0) { const q = [i]; lab[i] = k; for (let a = 0; a < q.length; a++) { const x = q[a] % N, y = q[a] / N | 0; for (let d = 0; d < 8; d += 2) { const X = x + D8[d][0], Y = y + D8[d][1], j = at(X, Y); if (X >= 0 && Y >= 0 && X < N && Y < N && h[j] > 0 && lab[j] < 0) { lab[j] = k; q.push(j); } } } if (q.length > bs) { bs = q.length; best = k; } k++; }
  for (let i = 0; i < h.length; i++) if (h[i] > 0 && lab[i] !== best) h[i] = -.06;
  /* water finds its way: fill hollows from the sea inwards, remember who drains where */
  const f = Float32Array.from(h), to = new Int32Array(N * N).fill(-1), seen = new Uint8Array(N * N), H = new Heap(), order = [];
  for (let i = 0; i < h.length; i++) if (h[i] <= 0) { seen[i] = 1; const x = i % N, y = i / N | 0; if (D8.some(([a, c]) => h[at(x + a, y + c)] > 0)) H.push(h[i], i); }
  while (H.size) { const [, i] = H.pop(), x = i % N, y = i / N | 0; if (h[i] > 0) order.push(i); for (const [a, c] of D8) { const X = x + a, Y = y + c; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const j = at(X, Y); if (seen[j]) continue; seen[j] = 1; f[j] = Math.max(h[j], Math.max(f[i], 0) + 1e-4 + R() * 2e-4); to[j] = i; H.push(f[j] + (a && c ? .002 : 0), j); } }
  const acc = new Float32Array(N * N); for (let i = order.length - 1; i >= 0; i--) { const j = order[i]; acc[j] += .6 + h[j] * 1.6; if (h[to[j]] > 0) acc[to[j]] += acc[j]; }
  /* rivers: follow the largest feeder up from each mouth */
  const ups = new Map(); for (const j of order) { const t = to[j]; if (!ups.has(t)) ups.set(t, []); ups.get(t).push(j); }
  /* a gentle, continuous wobble so that streams meander yet still meet */
  const wob = noise(I.rng(Math.round(ang * 1e6))), bend2 = (x, y) => [x + 2.1 * wob(x / 5.3, y / 5.3) + .8 * wob(x / 2.3 + 9, y / 2.3), y + 2.1 * wob(x / 5.3 + 31, y / 5.3 + 17) + .8 * wob(x / 2.3, y / 2.3 + 40)];
  const LIM = 60, rivers = [], streams = [], stack = [];
  for (const j of order) if (h[to[j]] <= 0 && acc[j] > LIM) stack.push([j, true]);
  stack.sort((p, q) => acc[q[0]] - acc[p[0]]);
  while (stack.length) { const [s0, main] = stack.shift(), cells = [s0]; let c = s0; for (;;) { const u = (ups.get(c) || []).filter(j => acc[j] > LIM).sort((p, q) => acc[q] - acc[p]); if (!u.length) break; u.slice(1).forEach(j => stack.push([j, false])); c = u[0]; cells.push(c); }
    const pts = [to[s0], ...cells].map((i, k) => k === 0 ? [i % N + .5, (i / N | 0) + .5] : bend2(i % N + .5, (i / N | 0) + .5)); const w = [to[s0], ...cells].map(i => Math.max(acc[i], LIM)); w[0] = acc[s0];
    const r = { pts: flow(pts, 2), w0: w[0], cells, main, len: cells.length }; streams.push(r); if (main && cells.length > 13) rivers.push(r); }
  const wet = new Float32Array(N * N).fill(99); // distance to a stream
  const coast = new Float32Array(N * N).fill(99);
  const spread = (F, src) => { const q = src.slice(); src.forEach(i => F[i] = 0); for (let a = 0; a < q.length; a++) { const i = q[a], x = i % N, y = i / N | 0; for (const [p, r] of D8) { const X = x + p, Y = y + r; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const j = at(X, Y), d = F[i] + (p && r ? 1.41 : 1); if (d < F[j] - .01) { F[j] = d; q.push(j); } } } };
  spread(wet, streams.flatMap(s => s.cells)); const edge = []; for (let i = 0; i < h.length; i++) if (h[i] <= 0) { const x = i % N, y = i / N | 0; if (D8.some(([a, c]) => h[at(x + a, y + c)] > 0)) edge.push(i); } spread(coast, edge);
  const damp = noise(R), wood = new Float32Array(N * N); for (let i = 0; i < h.length; i++) wood[i] = h[i] > 0 ? fbm(damp, (i % N) / 17, (i / N | 0) / 17, 3) + .22 - Math.max(0, h[i] - .42) * 2.2 : -1;
  return { h, acc, rivers: rivers.slice(0, 7), streams, wet, coast, wood, at, ang };
};

const frac = (L, x, y, r) => { let a = 0, n = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) { const X = x + i, Y = y + j; n++; if (X >= 0 && Y >= 0 && X < N && Y < N && L.h[at(X, Y)] > 0) a++; } return a / n; };
const slope = (L, x, y) => Math.hypot(L.h[at(x + 1, y)] - L.h[at(x - 1, y)], L.h[at(x, y + 1)] - L.h[at(x, y - 1)]);

I.pickSites = function (R, L, want) {
  const c = [];
  for (let y = 4; y < N - 4; y += 2) for (let x = 4; x < N - 4; x += 2) { const i = at(x, y), h = L.h[i]; if (h <= 0) continue;
    const sl = slope(L, x, y), co = L.coast[i], w = L.wet[i], big = w < 3 ? Math.min(1, L.acc[i] / 500 + .4) : 0;
    c.push({ x, y, s: (co < 4 ? .5 : 0) + (w < 2.6 ? .55 + big * .3 : 0) - sl * 6 - h * .8 + R() * .55 }); }
  c.sort((p, q) => q.s - p.s);
  const out = [], mouths = L.rivers.map(r => { const [x, y] = r.pts[Math.min(8, r.pts.length - 1)]; return { x: Math.round(x), y: Math.round(y), river: r, s: 2 }; });
  const far = (p, d) => out.every(q => Math.hypot(p.x - q.x, p.y - q.y) > d);
  for (const m of mouths) if (far(m, 12)) out.push(m);
  for (const p of c) if (out.length < want && far(p, 14)) out.push(p);
  for (const p of c.sort((a, d) => L.h[at(d.x, d.y)] - L.h[at(a.x, a.y)])) if (out.length < want + 2 && L.h[at(p.x, p.y)] < .62 && far(p, 13)) out.push(p); // a few hardy hill places
  for (const p of out) { const i = at(p.x, p.y), h = L.h[i], fr = frac(L, p.x, p.y, 9); p.h = h; p.co = L.coast[i]; p.wet = L.wet[i]; p.wood = L.wood[i];
    if (!p.river) { let bd = 4; for (const r of L.rivers) for (const [a, d] of r.pts) { const e = Math.hypot(a - p.x, d - p.y); if (e < bd) { bd = e; p.near = r; } } }
    p.kind = p.river ? 'mouth' : p.co < 5 ? fr < .5 ? 'cape' : 'bay' : p.wet < 3 ? (p.near && R() < .8 || R() < .4 ? 'ford' : h < .1 ? 'marsh' : 'field') : h > .34 ? 'hill' : p.wood > .22 ? 'wood' : R() < .5 ? 'home' : R() < .6 ? 'field' : 'stone'; }
  return out;
};
I.pickHills = function (L, sites) {
  const c = []; for (let y = 6; y < N - 6; y += 1) for (let x = 6; x < N - 6; x += 1) { const h = L.h[at(x, y)]; if (h > .3 && D8.every(([a, b]) => L.h[at(x + a * 2, y + b * 2)] <= h)) c.push({ x, y, h }); }
  c.sort((p, q) => q.h - p.h); const out = []; for (const p of c) if (out.length < 5 && out.every(q => Math.hypot(p.x - q.x, p.y - q.y) > 17) && sites.every(q => Math.hypot(p.x - q.x, p.y - q.y) > 7)) out.push(p); return out;
};
/* Cheapest walk between two places; old roads are cheaper to follow than new ones. */
I.path = function (L, a, goals, road) {
  const D = new Float32Array(N * N).fill(1e9), P = new Int32Array(N * N).fill(-1), H = new Heap(), s = at(a.x, a.y); D[s] = 0; H.push(0, s);
  while (H.size) { const [d, i] = H.pop(); if (d > D[i]) continue; if (goals.has(i)) { const o = []; for (let j = i; j >= 0; j = P[j]) o.push(j); return { cells: o, cost: d }; } const x = i % N, y = i / N | 0;
    for (const [p, q] of D8) { const X = x + p, Y = y + q; if (X < 1 || Y < 1 || X >= N - 1 || Y >= N - 1) continue; const j = at(X, Y); if (L.h[j] <= 0) continue; const e = d + (p && q ? 1.41 : 1) * (road[j] && road[i] ? .25 : 1 + Math.abs(L.h[j] - L.h[i]) * 60 + L.h[j] * 1.5 + (L.wet[j] < .5 ? 2.2 : 0) + (L.coast[j] < 2 ? .5 : 0)); if (e < D[j]) { D[j] = e; P[j] = i; H.push(e, j); } } }
  return null;
};
I.smooth = flow;
}
