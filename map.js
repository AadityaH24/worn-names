/* Draws any of the maps at any year. Map units: 180 high, north up. */
{
const N = 180, DPR = Math.min(2, devicePixelRatio || 1);
const formAt = globalThis.formAt = (p, y) => { let s = null; for (const f of p.f) if (f[0] <= y) s = f; return s; };
const powerName = globalThis.powerName = (P, y) => { let n = P.n; if (P.alt) for (const [a, b] of P.alt) if (a <= y) n = b; return n; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const G = 480, wob = new Float32Array(G * G); for (let i = 0; i < G * G; i++) { const x = i % G, y = i / G | 0; wob[i] = (noise(x / 26, y / 26) - .5) * .34 + (noise(x / 9 + 50, y / 9) - .5) * .13; }
const inside = (rings, x, y) => { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
globalThis.makeMap = function (cv, base, D, geo) {
  const [lon0, lon1, lat0, lat1] = D.ext, KY = N / (lat1 - lat0), KX = KY * Math.cos((lat0 + lat1) / 2 * Math.PI / 180), Wu = geo.w, PLACES = D.places, POWERS = D.powers;
  const proj = (lon, lat) => [(lon - lon0) * KX, (lat1 - lat) * KY];
  PLACES.forEach((p, i) => { p.id = i; p.t = p.t || 'town'; [p.x, p.y] = proj(...p.at); });
  const active = y => POWERS.map(P => { const q = P.p.find(k => k[0] <= y && y < k[1]); return q && { P, shape: q[2] }; }).filter(Boolean);
  const wobAt = (X, Y) => wob[Math.min(G - 1, Math.max(0, Y * 2 | 0)) * G + Math.min(G - 1, Math.max(0, X * 2 | 0))], tiny = P => P.n === 'French India' ? .4 : 0;
  /* strength of a circle-sketched power at a point: above 0 is inside */
  const pull = (shape, x, y, w) => { let m = -9; for (const [lo, la, r] of shape) { const [a, b] = proj(lo, la); m = Math.max(m, 1 - Math.hypot(x - a, y - b) / (r * KY)); } return m + w * .8; };
  const ruler = (p, y) => { let best = null, bs = 0; for (const a of active(y)) { let s = 0; if (typeof a.shape[0] === 'string') { [[0, 0], [0, -1.6], [1.4, -1], [-1.4, -1], [1.6, 0], [-1.6, 0]].forEach(([u, v], i) => { if (!s && a.shape.some(n => inside(geo.states[n], p.x + u, p.y + v))) s = 1 - i * .1; }); } else s = pull(a.shape, p.x, p.y, wobAt(p.x, p.y)) + tiny(a.P); if (s > bs) { bs = s; best = a.P; } } return best; };
  const x = cv.getContext('2d'); let W = 1, Ht = 1, k = 1, cx = Wu / 2, cy = N / 2, fit = 1, boxes = [], first = true, zone = null, zoneKey = '';
  const view = D.view || [6, Wu - 6, 5, N - 5], [x0, x1, y0, y1] = view, S = (a, b) => [(a - cx) * k + W / 2, (b - cy) * k + Ht / 2], back = (a, b) => [(a - W / 2) / k + cx, (b - Ht / 2) / k + cy];
  const clamp = () => { k = Math.max(fit * .95, Math.min(fit * 12, k)); cx = Math.max(x0, Math.min(x1, cx)); cy = Math.max(y0, Math.min(y1, cy)); };
  const path = (c, rings, f) => { c.beginPath(); for (const r of rings) { r.forEach((p, i) => { const q = f(p[0], p[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); } };
  /* territories are worked out once per change and kept as a picture */
  function zones(year) {
    const act = active(year), key = (year >= 1975) + act.map(a => a.P.n + a.shape.length + JSON.stringify(a.shape[0])).join('|'); if (key === zoneKey) return; zoneKey = key;
    const Z = 1080, q = Z / N, Zw = Math.round(Wu * q), Gw = Math.ceil(Wu * 2), Gh = 360, c = document.createElement('canvas'); c.width = Zw; c.height = Z; const g = c.getContext('2d'); g.save(); path(g, geo.land, (a, b) => [a * q, b * q]); g.clip(); const names = [];
    const poly = act.filter(a => typeof a.shape[0] === 'string'), blob = act.filter(a => typeof a.shape[0] !== 'string');
    for (const a of poly) for (const n of a.shape) { path(g, geo.states[n], (u, v) => [u * q, v * q]); g.fillStyle = a.P.c; g.globalAlpha = .3; g.fill('evenodd'); g.globalAlpha = .9; g.strokeStyle = '#5b4a3c'; g.lineWidth = 2.2; if (a.shape.length < 5) g.stroke(); }
    for (const a of poly) { let sx = 0, sy = 0, s = 0; for (const n of a.shape) for (const r of geo.states[n]) { let A = 0, X = 0, Y = 0; r.forEach((p, i) => { const o = r[(i + 1) % r.length], z = p[0] * o[1] - o[0] * p[1]; A += z; X += (p[0] + o[0]) * z; Y += (p[1] + o[1]) * z; }); sx += Math.sign(A) * X / 3; sy += Math.sign(A) * Y / 3; s += Math.abs(A); } names.push({ P: a.P, x: sx / s, y: sy / s, a: s }); }
    if (blob.length) { const im = document.createElement('canvas'); im.width = Gw; im.height = Gh; const t = im.getContext('2d'), d = t.createImageData(Gw, Gh), own = new Int8Array(Gw * Gh).fill(-1), sum = blob.map(() => [0, 0, 0]), cols = blob.map(a => [1, 3, 5].map(i => parseInt(a.P.c.slice(i, i + 2), 16)));
      for (let i = 0; i < Gw * Gh; i++) { const X = (i % Gw + .5) / 2, Y = ((i / Gw | 0) + .5) / 2; let b = -1, m = 0; blob.forEach((a, j) => { const s = pull(a.shape, X, Y, wobAt(X, Y)) + tiny(a.P); if (s > m && !(a.P.n === 'French India' && s < .4)) { m = s; b = j; } }); own[i] = b; if (b >= 0) { const s = sum[b]; s[0] += X; s[1] += Y; s[2]++; } }
      for (let i = 0; i < Gw * Gh; i++) { const b = own[i]; if (b < 0) continue; const e = [i - 1, i + 1, i - Gw, i + Gw].some(j => own[j] !== b); d.data.set([...cols[b], e ? 170 : 84], i * 4); }
      t.putImageData(d, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = 1; g.drawImage(im, 0, 0, Gw / 2 * q, Z); blob.forEach((a, j) => { const s = sum[j]; if (s[2]) names.push({ P: a.P, x: s[0] / s[2], y: s[1] / s[2], a: s[2] }); }); }
    /* the rest of modern India: thin state lines, then the national boundary */
    if (year >= 1975 && geo.india) { const has = new Set(poly.flatMap(a => a.shape)); g.globalAlpha = .55; g.strokeStyle = '#6b5a4c'; g.lineWidth = 1.4; for (const n in geo.states) if (!has.has(n)) { path(g, geo.states[n], (u, v) => [u * q, v * q]); g.stroke(); }
      g.globalAlpha = 1; g.strokeStyle = '#3a2430'; g.lineWidth = 4; g.lineJoin = 'round'; for (const l of geo.india) { g.beginPath(); l.forEach((p, i) => i ? g.lineTo(p[0] * q, p[1] * q) : g.moveTo(p[0] * q, p[1] * q)); g.stroke(); } }
    g.restore(); zone = { c, names };
  }
  function river(pts, w, col) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => { const q = S(p[0], p[1]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.stroke(); }
  function draw(year, sel, hits, playing) {
    const z = k / fit, L = S(0, 0); x.setTransform(DPR, 0, 0, DPR, 0, 0); x.fillStyle = '#0b5a68'; x.fillRect(0, 0, W, Ht); x.imageSmoothingQuality = 'high'; x.drawImage(base, L[0], L[1], Wu * k, N * k);
    zones(year); x.drawImage(zone.c, L[0], L[1], Wu * k, N * k); x.lineCap = x.lineJoin = 'round';
    for (const n in geo.rivers) { const big = ['Godävari', 'Krishna', 'Cauvery', 'Ganges', 'Yamuna', 'Brahmaputra', 'Narmada'].includes(n); for (const r of geo.rivers[n]) river(r, Math.min(5, (big ? .52 : .32) * k ** .8), '#2b8799'); }
    if (sel && sel.geo && geo.rivers[sel.geo]) for (const r of geo.rivers[sel.geo]) { river(r, 7, '#ffd447'); river(r, 3, '#0a6f88'); }
    if (hits && hits.power) { const P = hits.power, a = active(year).find(q => q.P === P); if (a && typeof a.shape[0] !== 'string') { x.strokeStyle = P.c; x.setLineDash([7, 6]); x.lineWidth = 2.5; for (const [lo, la, r] of a.shape) { const q = S(...proj(lo, la)); x.beginPath(); x.arc(q[0], q[1], r * KY * k, 0, 7); x.stroke(); } x.setLineDash([]); } }
    const u = Math.min(9, Math.max(3.4, k * .95));
    for (const o of [...PLACES].sort((a, b) => a.y - b.y)) { if (o.t !== 'town' || !formAt(o, year)) continue; const [a, b] = S(o.x, o.y); if (a < -30 || b < -30 || a > W + 30 || b > Ht + 30) continue; const n = Math.max(1, Math.round((year > 1800 ? o.w : 3 + (o.id * 7 % 3)) * (z > 1.6 ? 1 : .55))), P = ruler(o, year), col = P ? P.c : '#4b6068';
      for (let i = 0; i < n; i++) { const an = i * 2.4 + o.id, d = .95 * Math.sqrt(i), X = a + Math.cos(an) * d * u * 1.35, Y = b + Math.sin(an) * d * u; x.fillStyle = 'rgba(20,40,40,.3)'; x.fillRect(X - u * .35, Y - u * .1, u * 1.05, u * .5); x.fillStyle = '#fffaf0'; x.fillRect(X - u * .5, Y - u * .35, u, u * .7); x.fillStyle = col; x.beginPath(); x.moveTo(X - u * .66, Y - u * .3); x.lineTo(X, Y - u * .95); x.lineTo(X + u * .66, Y - u * .3); x.fill(); } }
    labels(year, sel, hits, playing, z, u);
  }
  const FONT = '"Gentium Book Plus",Gentium,Georgia,serif';
  function labels(year, sel, hits, playing, z, u) {
    boxes = []; const hit = new Set(hits && hits.ids || []), list = [], clash = b => boxes.some(q => b[0] < q.b[2] && b[2] > q.b[0] && b[1] < q.b[3] && b[3] > q.b[1]);
    for (const o of PLACES) { const f = formAt(o, year); if (f) list.push({ o, text: f[1], fresh: playing && f[0] > D.start && year - f[0] < 26, pr: (o === sel ? 1e6 : 0) + (hit.has(o.id) ? 1e5 : 0) + o.w * 10 + (o.t === 'land' ? 90 : o.t !== 'town' ? 14 : 0) }); }
    for (const l of list) if (l.fresh) l.pr += 5e4; list.sort((a, b) => b.pr - a.pr);
    for (const l of list) { const o = l.o, on = o === sel, h = hit.has(o.id), it = o.t !== 'town'; const [a, b] = S(o.x, o.y); if (a < -30 || b < -20 || a > W + 30 || b > Ht + 20) continue; const land = o.t === 'land', size = land ? 17 + (z > 1.6 ? 3 : 0) : it ? 14 + (z > 1.6 ? 1.5 : 0) : Math.min(21, 12.4 + o.w * .42 + (z - 1) * .7);
      x.font = `${it ? 'italic ' : ''}${on || land || o.w > 7 && !it ? 700 : 400} ${Math.max(13, size)}px ${FONT}`; const w = x.measureText(l.text).width;
      if (o.t === 'hill') { x.fillStyle = '#5d3d33'; x.beginPath(); x.moveTo(a - 5, b + 3); x.lineTo(a, b - 6); x.lineTo(a + 5, b + 3); x.fill(); }
      const mid = o.t !== 'town' && o.t !== 'hill', off = mid ? 0 : o.t === 'hill' ? 14 : u * 1.5 + size * .62, side = w / 2 + u * 2.2, opts = mid ? [[0, 0], [0, 16], [0, -16], [0, 32], [0, -32]] : [[0, off], [side, 0], [-side, 0], [0, -off - 2]]; let put = null;
      for (const [dx, dy] of opts) { const X = a + dx, Y = b + dy, bb = [X - w / 2 - 2, Y - size * .52, X + w / 2 + 2, Y + size * .52]; if (bb[0] < 2 || bb[2] > W - 2 || bb[1] < 0 || bb[3] > Ht) continue; if (!clash(bb)) { put = [X, Y, bb]; break; } }
      if (!put && on) { const X = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, a)); put = [X, b + off, [X - w / 2, b + off - 8, X + w / 2, b + off + 8]]; }
      if (!put) { if (h) { x.fillStyle = '#ffd447'; x.strokeStyle = '#10252d'; x.lineWidth = 1.5; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); x.stroke(); } boxes.push({ b: [a - 4, b - 4, a + 4, b + 4], o, faint: 1 }); continue; }
      const [X, Y, bb] = put; boxes.push({ b: bb, o }); x.textAlign = 'center'; x.textBaseline = 'middle';
      if (on || h || l.fresh) { x.fillStyle = on || h ? '#ffd447' : 'rgba(255,212,71,.88)'; x.beginPath(); x.roundRect(bb[0] - 3, bb[1] - 2, bb[2] - bb[0] + 6, bb[3] - bb[1] + 4, 5); x.fill(); } else { x.strokeStyle = o.t === 'river' || o.t === 'lake' ? 'rgba(222,240,226,.92)' : 'rgba(255,252,232,.92)'; x.lineWidth = 3.6; x.strokeText(l.text, X, Y); }
      x.fillStyle = o.t === 'river' || o.t === 'lake' ? '#0a5670' : land ? '#5a2348' : o.t === 'hill' ? '#4c332a' : '#10252d'; x.fillText(l.text, X, Y); }
    /* the powers' names go into whatever room is left */
    for (const n of [...zone.names].sort((a, b) => b.a - a.a)) { const text = powerName(n.P, year), size = Math.min(24, 14 + Math.sqrt(n.a) * .022 * Math.sqrt(k)); x.font = `italic 700 ${size}px ${FONT}`; const w = x.measureText(text).width, [a, b] = S(n.x, n.y); if (n.P.quiet || n.P.n.startsWith('India,')) continue;
      for (const [dx, dy] of [[0, 0], [0, -18], [0, 18], [0, -36], [0, 36], [-34, 0], [34, 0], [0, -56], [0, 56], [-60, -20], [60, 20], [60, -20], [-60, 20], [0, -76], [0, 76]]) { const X = a + dx, Y = b + dy, bb = [X - w / 2, Y - size * .5, X + w / 2, Y + size * .5]; if (bb[0] < 2 || bb[2] > W - 2 || bb[1] < 0 || bb[3] > Ht || clash(bb)) continue; boxes.push({ b: bb, P: n.P }); x.strokeStyle = 'rgba(255,252,232,.75)'; x.lineWidth = 3; x.strokeText(text, X, Y); x.fillStyle = n.P.c; x.fillText(text, X, Y); break; } }
    x.font = `italic 400 ${W > 600 ? 19 : 15}px ${FONT}`; x.fillStyle = '#d9f0e8'; if (W > 600) for (const [t, lo, la] of D.seas) { const [a, b] = S(...proj(lo, la)); if (t === 'Sri Lanka') x.fillStyle = '#4c4a35'; x.fillText(t, a, b); }
  }
  function resize() { const r = cv.parentNode.getBoundingClientRect(), z = k / fit; W = Math.max(50, r.width); Ht = Math.max(50, r.height); cv.width = W * DPR; cv.height = Ht * DPR; fit = Math.min(W / (x1 - x0), Ht / (y1 - y0)); k = fit * (first ? 1 : z); if (first) { cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; first = false; } clamp(); }
  return { draw, resize, ruler, active, zoom(f, a = W / 2, b = Ht / 2) { const [p, q] = back(a, b); k *= f; clamp(); const [c, d] = back(a, b); cx += p - c; cy += q - d; clamp(); }, pan(a, b) { cx -= a / k; cy -= b / k; clamp(); },
    look(o) { const [a, b] = S(o.x, o.y); if (k / fit > 1.3 || a < 20 || b < 20 || a > W - 20 || b > Ht - 20) { cx = o.x; cy = o.y; clamp(); } },
    pick(a, b) { let best = null, bd = 24; for (const q of boxes) { const c = Math.max(q.b[0] - a, 0, a - q.b[2]), d = Math.max(q.b[1] - b, 0, b - q.b[3]); let e = q.faint ? 99 : Math.hypot(c, d) + (q.P ? 6 : 0); if (q.o) { const [X, Y] = S(q.o.x, q.o.y); e = Math.min(e, Math.hypot(X - a, Y - b) * .8 + 2); } if (e < bd) { bd = e; best = q; } } return best; } };
};
}
