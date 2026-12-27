/* Run with: node check.js. Fails if anything on a map lacks a source, or points at something missing. */
for (const f of ['sources', 'south', 'north', 'north-east', 'west', 'east']) require('./maps/' + f + '.js');
let bad = 0, n = 0; const used = {}, no = (...a) => { bad++; console.log('PROBLEM', ...a); };
const cite = (s, where) => { n++; if (!s) return no('no source:', where); for (const k of s.split(' ')) { const b = k.split(':')[0]; if (!SOURCES[b]) no('unknown source', k, where); used[b] = (used[b] || 0) + 1; } };
for (const id in MAPS) { const M = MAPS[id], N = new Set(M.places.map(p => p.n)); let [a, b, c, d] = M.ext; if (N.size !== M.places.length) no(id, 'duplicate place'); if (!N.has(M.open)) no(id, 'open');
  for (const p of M.places) { const [x, y] = p.at; if (x < a || x > b || y < c || y > d) no(id, p.n, 'off the map'); if (!p.mc && !/^Not covered|^Unsettled/.test(p.means)) no(id, p.n, 'meaning without a source'); if (p.mc) cite(p.mc, p.n); if (p.tale) cite(p.tale[2], p.n + ' story'); let l = -1e9; for (const f of p.f) { cite(f[5], id + ' ' + p.n + ' ' + f[1]); if (f[0] <= l) no(id, p.n, 'order', f[1]); if (f[0] < M.start) no(id, p.n, 'before the start'); l = f[0]; if (!['own', 'abroad', 'rename', 'official'].includes(f[2])) no('kind', p.n); } }
  for (const P of M.powers) { cite(P.src, id + ' ' + P.n); for (const q of P.p) if (!(q[0] < q[1])) no('years', P.n); }
  let l = -1e9; for (const e of M.events) { cite(e[4], id + ' ' + e[1]); for (const q of e[2]) if (!N.has(q)) no(id, 'event names', q); if (e[0] < l) no(id, 'event order', e[0]); l = e[0]; }
  for (const w of M.ways) { cite(w[4], id + ' ' + w[0]); for (const q of w[3]) if (!N.has(q)) no(id, 'way names', q); } }
for (const k in SOURCES) if (!used[k] && k !== 'eto') console.log('unused source', k);
console.log(bad ? bad + ' problems' : 'All good:', n, 'claims, every one with a source.', Object.values(MAPS).map(m => m.places.length + ' places').join(', ')); process.exit(bad ? 1 : 0);
