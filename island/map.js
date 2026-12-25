/* Drawing the island at any year. */
{
const I = globalThis.Isle, N = I.N, DPR = Math.min(2, globalThis.devicePixelRatio || 1);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const SEA = ['#0b5a68', '#0f6673', '#187783', '#2d9095', '#5bb0a8'].map(hex), LAND = [[0, '#e4e5a9'], [.09, '#d9dd97'], [.2, '#d6cf85'], [.33, '#d5b976'], [.48, '#c69c68'], [.64, '#b2826a'], [.8, '#e9e2da']].map(([a, c]) => [a, hex(c)]);
const INK = '#10252d', COL = { A: '#14507a', B: '#b0124a' }, PX = 960;

function upsample(src, M) { // cubic B-spline, rows then columns: no grid shows through
  const W = Array.from({ length: M }, (_, i) => { const p = (i + .5) * N / M - .5, k = Math.floor(p), t = p - k; return [k, [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6]]; });
  const cl = v => v < 0 ? 0 : v >= N ? N - 1 : v, a = new Float32Array(M * N), o = new Float32Array(M * M);
  for (let y = 0; y < N; y++) for (let x = 0; x < M; x++) { const [k, w] = W[x]; let s = 0; for (let j = 0; j < 4; j++) s += w[j] * src[y * N + cl(k - 1 + j)]; a[y * M + x] = s; }
  for (let y = 0; y < M; y++) { const [k, w] = W[y]; for (let j = 0; j < 4; j++) { const r = cl(k - 1 + j) * M, q = w[j]; for (let x = 0; x < M; x++) o[y * M + x] += q * a[r + x]; } }
  return o;
}
I.paintLand = function (H) {
  const M = PX, h = upsample(H.L.h, M), R = I.rng(H.seed), n = I.noise(R), c = document.createElement('canvas'); c.width = c.height = M; const x = c.getContext('2d'), im = x.createImageData(M, M), d = im.data;
  for (let i = 0; i < M * M; i++) { const X = i % M, Y = i / M | 0; const e = Math.min(X, Y, M - 1 - X, M - 1 - Y) / M; if (h[i] <= 0) h[i] -= Math.max(0, .07 - e) * 6; h[i] += .014 * n(X / 9, Y / 9) + .008 * n(X / 4 + 30, Y / 4); }
  const band = new Uint8Array(M * M);
  for (let i = 0; i < M * M; i++) { const v = h[i]; band[i] = v <= 0 ? v > -.045 ? 4 : v > -.11 ? 3 : v > -.2 ? 2 : v > -.32 ? 1 : 0 : 10 + LAND.findLastIndex(([a]) => v >= a); }
  for (let i = 0; i < M * M; i++) { const b = band[i], X = i % M, col = b < 10 ? SEA[b] : LAND[b - 10][1]; let m = 1, e = 0;
    if (b >= 10 && X > 1 && i > 2 * M && X < M - 2 && i < M * (M - 2)) { const g = (h[i - 2] - h[i + 2]) + (h[i - 2 * M] - h[i + 2 * M]); m = Math.max(.72, Math.min(1.16, 1 - g * 4.2)); }
    const r = band[i + 1] ?? b, u = band[i + M] ?? b; if (X < M - 1 && r !== b || u !== b) e = (b < 10) !== (r < 10) || (b < 10) !== (u < 10) ? 1 : b < 10 ? .12 : .2;
    for (let k = 0; k < 3; k++) { let v = col[k] * m; v = e === 1 ? [16, 60, 72][k] : b < 10 ? v + (255 - v) * e : v * (1 - e); d[i * 4 + k] = v; } d[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
};

I.makeMap = function (cv, H) {
  const x = cv.getContext('2d'), L = H.L, land = I.paintLand(H), R = I.rng(H.seed + 77), STEP = 20, T = 61;
  let W = 1, Ht = 1, k = 1, cx = N / 2, cy = N / 2, fit = 1, boxes = [];
  let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let i = 0; i < N * N; i++) if (L.h[i] > 0) { const a = i % N, b = i / N | 0; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  /* woods shrink and fields spread as each place grows; worked out once, every twenty years */
  const radius = (o, y) => { const p = H.pop(o, y); return p ? 2.4 + Math.sqrt(p) * .29 : 0; }, rad = H.towns.map(o => Array.from({ length: T }, (_, t) => Math.min(17, radius(o, t * STEP))));
  const trees = [], fields = [];
  for (let gy = 1; gy < N; gy += 2.5) for (let gx = 1; gx < N; gx += 2.5) { const X = gx + R() * 2.2, Y = gy + R() * 2.2, i = (Y | 0) * N + (X | 0), r = R(); if (!(L.h[i] > .015)) continue; const d = H.towns.map(o => Math.hypot(o.x - X, o.y - Y));
    if (L.wood[i] > -.02 + r * .16 && L.wet[i] > .8) { const on = new Uint8Array(T); for (let t = 0; t < T; t++) on[t] = d.every((e, j) => e > rad[j][t] * (.72 + r * .5)) ? 1 : 0; trees.push({ X, Y, on, s: .8 + r * .5, pine: L.h[i] > .26 }); }
    if (L.h[i] < .34 && L.wet[i] > 1 && L.coast[i] > 1.5) { const on = new Uint8Array(T); let any = 0; for (let t = 0; t < T; t++) on[t] = d.some((e, j) => e > 2.2 && e < rad[j][t] * (.35 + r * .5)) ? any = 1 : 0; if (any) fields.push({ X, Y, on, a: (Math.round(X / 11) * 1.7 + Math.round(Y / 11) * .9) % 3.14, c: ['#efdc79', '#c3d06a', '#e2c25c', '#a9c06a'][Math.floor(r * 7919) % 4] }); } }
  const stamp = pine => { const c = document.createElement('canvas'); c.width = 40; c.height = 48; const g = c.getContext('2d'); g.fillStyle = 'rgba(40,70,50,.3)'; g.beginPath(); g.ellipse(24, 41, 13, 5, 0, 0, 7); g.fill();
    if (pine) { for (const [col, a, b] of [['#2c6150', 4, 36], ['#44806a', 4, 20]]) { g.fillStyle = col; g.beginPath(); g.moveTo(20, 2); g.lineTo(b, 40); g.lineTo(a, 40); g.fill(); } } else { g.fillStyle = '#5b4636'; g.fillRect(18, 32, 4, 9); g.fillStyle = '#39764c'; g.beginPath(); g.arc(20, 20, 15, 0, 7); g.fill(); g.fillStyle = '#5b9a5b'; g.beginPath(); g.arc(16, 16, 9.5, 0, 7); g.fill(); } return c; }, st = [stamp(false), stamp(true)];
  const houses = H.towns.map(o => { const r = I.rng(o.id * 31 + 5), out = []; for (let i = 0; i < 18; i++) { const a = i * 2.4 + r(), d = .9 * Math.sqrt(i) * (.9 + r() * .35); out.push([Math.cos(a) * d * 1.25, Math.sin(a) * d * .85]); } return out.filter(([c, d]) => { const i = Math.round(o.y + d * 1.26) * N + Math.round(o.x + c * 1.26); return L.h[i] > .004; }); });

  const S = (X, Y) => [(X - cx) * k + W / 2, (Y - cy) * k + Ht / 2], back = (a, b) => [(a - W / 2) / k + cx, (b - Ht / 2) / k + cy];
  const clamp = () => { k = Math.max(fit * .9, Math.min(fit * 7, k)); cx = Math.max(x0, Math.min(x1, cx)); cy = Math.max(y0, Math.min(y1, cy)); };
  const line = pts => { x.beginPath(); pts.forEach((p, i) => { const q = S(p[0], p[1]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); };

  function draw(year, sel, hits, playing) {
    const t = Math.min(T - 1, Math.max(0, year / STEP | 0)), z = k / fit; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.fillStyle = '#0b5a68'; x.fillRect(0, 0, W, Ht); x.imageSmoothingQuality = 'high';
    const [lx, ly] = S(0, 0); x.drawImage(land, lx, ly, N * k, N * k); x.lineCap = x.lineJoin = 'round';
    const see = (X, Y, m) => { const [a, b] = S(X, Y); return a > -m && b > -m && a < W + m && b < Ht + m; };
    for (const f of fields) if (f.on[t] && see(f.X, f.Y, 9)) { const [a, b] = S(f.X, f.Y), s = k * 1.25; x.save(); x.translate(a, b); x.rotate(f.a); x.fillStyle = f.c; x.fillRect(-s, -s * .7, s * 2, s * 1.4); if (k > 3.4) { x.strokeStyle = 'rgba(90,80,20,.3)'; x.lineWidth = .7; x.beginPath(); for (let i = -2; i < 3; i++) { x.moveTo(-s, i * s * .25); x.lineTo(s, i * s * .25); } x.stroke(); } x.restore(); }
    x.strokeStyle = '#2b8799';
    for (const s of L.streams) { x.lineWidth = Math.min(6, Math.max(.8, Math.sqrt(s.w0) * .042 * k ** .72)); const w = x.lineWidth, n = s.pts.length, q = Math.ceil(n / 7); for (let i = 0; i < n - 1; i += q) { x.lineWidth = Math.max(.7, w * (1 - .75 * i / n)); line(s.pts.slice(i, i + q + 1)); x.stroke(); } }
    if (sel && sel.type === 'river') { x.strokeStyle = '#ffd447'; x.lineWidth = 7; line(sel.r.pts); x.stroke(); x.strokeStyle = '#0a6f88'; x.lineWidth = 3; line(sel.r.pts); x.stroke(); }
    for (const r of H.roads) if (r.y <= year) { line(r.pts); x.strokeStyle = 'rgba(90,60,40,.75)'; x.lineWidth = Math.min(4.4, .55 * k + 1); x.stroke(); x.strokeStyle = '#fff6e0'; x.lineWidth = Math.min(2.6, .32 * k + .4); x.stroke(); }
    const ts = k * 2.7; for (const f of trees) if (f.on[t] && see(f.X, f.Y, 14)) { const [a, b] = S(f.X, f.Y), s = ts * f.s; x.drawImage(st[+f.pine], a - s / 2, b - s, s, s * 1.2); }
    H.towns.forEach((o, i) => { const s = I.stageAt(o, year); if (!s) return; const p = H.pop(o, year), [a, b] = S(o.x, o.y), u = Math.min(11, Math.max(3.6, k * 1.05)); if (a < -60 || b < -60 || a > W + 60 || b > Ht + 60) return;
      if (!p) { x.strokeStyle = '#6d6a5e'; x.lineWidth = 1.5; for (const [c, d] of houses[i].slice(0, 3)) x.strokeRect(a + c * u * 1.2 - u / 2, b + d * u * 1.2 - u / 2, u * .8, u * .6); return; }
      const B = o.taken && o.taken <= year || o.coined && o.t0 === 'B' && !o.renamed, n = Math.max(1, Math.min(18, Math.round(1 + 2.1 * Math.log2(Math.max(1, p / 22))))), hs = houses[i].slice(0, n).sort((c, d) => c[1] - d[1]);
      for (const [c, d] of hs) { const X = a + c * u * 1.2, Y = b + d * u * 1.2; x.fillStyle = 'rgba(20,40,40,.28)'; x.fillRect(X - u * .35, Y - u * .1, u * 1.05, u * .5); x.fillStyle = '#fffaf0'; x.fillRect(X - u * .5, Y - u * .35, u, u * .7); x.fillStyle = B ? COL.B : COL.A; x.beginPath(); x.moveTo(X - u * .66, Y - u * .3); x.lineTo(X, Y - u * .95); x.lineTo(X + u * .66, Y - u * .3); x.fill(); }
      if (o.light && o.light <= year) { const X = a + u * 3, Y = b; x.fillStyle = 'rgba(255,212,71,.35)'; x.beginPath(); x.arc(X, Y - u * 2.6, u * 1.7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X - u * .45, Y); x.lineTo(X - u * .28, Y - u * 2.3); x.lineTo(X + u * .28, Y - u * 2.3); x.lineTo(X + u * .45, Y); x.fill(); x.fillStyle = COL.B; x.fillRect(X - u * .38, Y - u * 1.4, u * .76, u * .5); x.fillStyle = '#ffd447'; x.fillRect(X - u * .3, Y - u * 2.9, u * .6, u * .6); } });
    labels(year, sel, hits, playing, z);
  }
  function labels(year, sel, hits, playing, z) {
    boxes = []; const list = [], hit = new Set((hits || []).map(h => h.id));
    for (const o of H.names) { if (o.type === 'island') continue; const s = I.stageAt(o, year); if (!s) continue; const p = o.type === 'town' ? H.pop(o, year) : 0, text = H.written(o, year), fresh = playing && year - s.y < 16;
      list.push({ o, text, p, fresh, pr: (o === sel ? 1e6 : 0) + (hit.has(o.id) ? 1e5 : 0) + (o.type === 'river' ? 420 + o.r.w0 * .3 : o.type === 'hill' ? 200 + o.h * 300 : p || 30) }); }
    list.sort((a, b) => b.pr - a.pr); const clash = b => boxes.some(q => b[0] < q.b[2] && b[2] > q.b[0] && b[1] < q.b[3] && b[3] > q.b[1]);
    for (const l of list) { const o = l.o, on = o === sel, h = hit.has(o.id); let [a, b] = S(o.x, o.y); if (a < -40 || b < -20 || a > W + 40 || b > Ht + 20) continue;
      const size = o.type === 'town' ? Math.min(23, 13 + Math.log10(Math.max(1, l.p / 60)) * 3.6 + (z - 1) * .8) : 14 + (z > 1.6 ? 1.5 : 0); const it = o.type !== 'town' || !l.p;
      x.font = `${it ? 'italic ' : ''}${on || l.p > 1500 ? 700 : 400} ${Math.max(13, size)}px "Gentium Book Plus",Gentium,Georgia,serif`; const w = x.measureText(l.text).width, g = Math.min(11, Math.max(3.6, k * 1.05));
      if (o.type === 'hill') { x.fillStyle = '#5d3d33'; x.beginPath(); x.moveTo(a - 5, b + 3); x.lineTo(a, b - 6); x.lineTo(a + 5, b + 3); x.fill(); }
      const off = o.type === 'river' ? 0 : o.type === 'hill' ? 15 : g * 2 + size * .7, opts = o.type === 'river' ? [[0, 0], [0, 16], [0, -16], [w * .6, 0], [-w * .6, 0]] : [[0, off], [0, -off], [w / 2 + g * 2.6, 0], [-w / 2 - g * 2.6, 0]];
      let put = null; for (const [dx, dy] of opts) { const X = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, a + dx)), Y = b + dy, bb = [X - w / 2 - 3, Y - size * .55, X + w / 2 + 3, Y + size * .55]; if (bb[1] < 0 || bb[3] > Ht) continue; if (!clash(bb)) { put = [X, Y, bb]; break; } }
      if (!put && h && !on) { x.fillStyle = '#ffd447'; x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); x.stroke(); }
      if (!put && on) put = [a, b + off, [a - w / 2, b + off - 8, a + w / 2, b + off + 8]]; if (!put) { boxes.push({ b: [a - 4, b - 4, a + 4, b + 4], o, faint: 1 }); continue; }
      const [X, Y, bb] = put; boxes.push({ b: bb, o }); x.textAlign = 'center'; x.textBaseline = 'middle';
      if (on || h || l.fresh) { x.fillStyle = on || h ? '#ffd447' : 'rgba(255,212,71,.85)'; x.beginPath(); x.roundRect(bb[0] - 3, bb[1] - 2, bb[2] - bb[0] + 6, bb[3] - bb[1] + 4, 5); x.fill(); }
      else { x.strokeStyle = o.type === 'river' ? 'rgba(222,240,226,.92)' : 'rgba(255,252,232,.92)'; x.lineWidth = 3.6; x.lineJoin = 'round'; x.strokeText(l.text, X, Y); }
      const B = o.taken && o.taken <= year || o.t0 === 'B' && !o.renamed; x.fillStyle = o.type === 'town' ? !l.p ? '#5f5c50' : B ? '#9b0d3f' : '#0f3f63' : B ? '#9b0d3f' : o.type === 'river' ? '#0a5670' : '#4c332a'; x.fillText(l.text, X, Y); }
    x.font = 'italic 400 20px "Gentium Book Plus",Gentium,Georgia,serif'; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillStyle = '#fff'; x.strokeStyle = '#0b5a68'; x.lineWidth = 5; const nm = H.written(H.isle, year); x.strokeText(nm, 16, 6); x.fillText(nm, 16, 6);
  }
  function resize() { const r = cv.parentNode.getBoundingClientRect(), first = W === 1, z = k / fit; W = Math.max(50, r.width); Ht = Math.max(50, r.height); cv.width = W * DPR; cv.height = Ht * DPR; fit = Math.min(W / (x1 - x0 + 10), Ht / (y1 - y0 + 14)); k = fit * (first ? 1 : z); if (first) { cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; } clamp(); }
  /* the emptiest corner of the sea, for the zoom buttons */
  const corner = () => { const n = { br: 0, tr: 0, bl: 0 }; for (let j = 0; j < 40; j++) for (let i = 0; i < 60; i++) { if (L.h[(N - 12 - j) * N + N - 8 - i] > 0) n.br++; if (L.h[(12 + j) * N + N - 8 - i] > 0) n.tr++; if (L.h[(N - 12 - j) * N + 8 + i] > 0) n.bl++; } return Object.keys(n).sort((a, b) => n[a] - n[b])[0]; };
  return { draw, corner, resize, zoom(f, a = W / 2, b = Ht / 2) { const [p, q] = back(a, b); k *= f; clamp(); const [c, d] = back(a, b); cx += p - c; cy += q - d; clamp(); }, pan(a, b) { cx -= a / k; cy -= b / k; clamp(); },
    look(o) { const [a, b] = S(o.x, o.y); if (k / fit > 1.3 || a < 20 || b < 20 || a > W - 20 || b > Ht - 20) { cx = o.x; cy = o.y; clamp(); } },
    pick(a, b) { let best = null, bd = 26; for (const q of boxes) { const c = Math.max(q.b[0] - a, 0, a - q.b[2]), d = Math.max(q.b[1] - b, 0, b - q.b[3]), [X, Y] = S(q.o.x, q.o.y), e = Math.min(q.faint ? 99 : Math.hypot(c, d), Math.hypot(X - a, Y - b) * .8 + 2); if (e < bd) { bd = e; best = q.o; } } return best; } };
};
}
