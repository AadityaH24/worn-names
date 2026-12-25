/* Search over every name on every map: modern names, old forms, native scripts and powers. */
{
/* lower case, no accents, no punctuation. Marks inside Indian scripts stay, since there they are vowels. */
const fold = globalThis.fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
/* spelling distance, with a swap of two neighbours as one step; gives up beyond the limit */
const gap = (a, b, lim) => { if (Math.abs(a.length - b.length) > lim) return 9; let p2 = null, p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); } p2 = p; p = c; } return p[b.length]; };
let index = null, notes = null;
const build = () => { index = []; for (const map in MAPS) { const D = MAPS[map];
  D.places.forEach((p, i) => { const now = p.f[p.f.length - 1], base = { map, place: i, now: p.n };
    index.push({ ...base, text: p.n, key: fold(p.n), year: null, modern: true });
    if (p.na) index.push({ ...base, text: p.na[1], key: fold(p.na[1]), lang: p.na[0], year: null, modern: true });
    p.f.forEach((f, n) => { if (f !== now || f[1] !== p.n) index.push({ ...base, text: f[1], key: fold(f[1]), year: f[0], about: !!f[4], from: n }); }); });
  D.powers.forEach((P, i) => { for (const n of [P.n, ...(P.alt || []).map(a => a[1])]) index.push({ map, power: i, text: n, key: fold(n), when: P.y }); }); } return index; };
/* one result per place or power, best spelling first */
globalThis.findNames = (q, max = 30) => { const k = fold(q); if (!k) return { hits: [], near: false }; const list = index || build(), best = new Map();
  const take = (e, s) => { const id = e.map + (e.power === undefined ? 'n' + e.place : 'p' + e.power), old = best.get(id); s += e.power === undefined ? 0 : .5; if (!old || s < old.s) best.set(id, { ...e, s }); };
  for (const e of list) { const at = e.key.indexOf(k); if (at < 0) continue; take(e, e.key === k ? 0 : at === 0 ? 2 : e.key[at - 1] === ' ' ? 3 : 5); }
  /* nothing by name: look for the word in what the cards say */
  if (!best.size && k.length > 2) { notes = notes || Object.keys(MAPS).flatMap(map => MAPS[map].places.map((p, place) => ({ map, place, now: p.n, text: p.n, key: fold(p.n), year: null, note: true, words: ' ' + fold([p.means, p.lore, p.more, ...(p.tale || []).slice(0, 2), ...p.f.map(f => f[3])].filter(Boolean).join(' ')) + ' ' })));
    for (const e of notes) if (e.words.includes(' ' + k + ' ')) take(e, 6); }
  let near = false; if (!best.size && k.length > 3) { near = true; const lim = k.length > 6 ? 2 : 1; for (const e of list) for (const w of new Set([e.key, ...e.key.split(' ')])) { const d = gap(k, w, lim); if (d <= lim && w.length > 3) take(e, 6 + d); } }
  return { near, hits: [...best.values()].sort((a, b) => a.s - b.s || a.key.length - b.key.length || a.text.localeCompare(b.text)).slice(0, max) }; };
}
