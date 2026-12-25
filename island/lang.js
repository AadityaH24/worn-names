/* Two invented languages and the sound changes that wear them down.
   A word is an array of sounds; the stressed vowel carries a trailing ˈ. */
globalThis.Isle = globalThis.Isle || {};
{
const I = globalThis.Isle;
I.rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const VOW = new Set(['a', 'e', 'i', 'o', 'u', 'ø', 'y', 'ə', 'ai', 'au', 'ie', 'uo']);
const b = p => p ? p.replace('ˈ', '') : '';            // the bare sound
const V = p => VOW.has(b(p));
const C = p => !!p && !V(p);
const st = p => !!p && p.endsWith('ˈ');
const like = (p, q) => q + (st(p) ? 'ˈ' : '');          // q, keeping p's stress
const SON = new Set(['m', 'n', 'ŋ', 'l', 'r', 'w', 'j']);
const STOP = new Set(['p', 't', 'k', 'b', 'd', 'g']);
const front = p => ['i', 'e', 'ie', 'y', 'ø', 'j'].includes(b(p));

/* Can these consonants stand together? Used before any vowel is dropped. */
function runOk(run, place) {
  if (run.length < 2) return true;
  if (run.some((c, i) => i && c === run[i - 1])) return run.length === 2 && place !== 'start';
  if (place === 'start') return run.length === 2 && ((STOP.has(run[0]) || 'fθxs'.includes(run[0])) && ['l', 'r', 'w'].includes(run[1]) && !(run[0] === 't' && run[1] === 'l') && !(run[0] === 'd' && run[1] === 'l') || run[0] === 's' && 'ptkmn'.includes(run[1]));
  if (place === 'end') return run.length === 2 && ((run[0] === 'l' || run[0] === 'r') && !['w', 'j', 'r', 'ŋ', 'h'].includes(run[1]) || 'mnŋ'.includes(run[0]) && (STOP.has(run[1]) || 'szʃθ'.includes(run[1])) || 'sʃxf'.includes(run[0]) && 'ptk'.includes(run[1]));
  if (run.length === 2) return run[1] !== 'ŋ' && !(run[0] === 'h');
  return run.length === 3 && SON.has(run[0]) && ['l', 'r'].includes(run[2]) && !SON.has(run[1]);
}
function legal(w) {
  if (!w.some(V)) return false;
  let i = 0;
  while (i < w.length) {
    if (V(w[i])) { i++; continue; }
    let j = i; while (j < w.length && C(w[j])) j++;
    if (!runOk(w.slice(i, j), i === 0 ? 'start' : j === w.length ? 'end' : 'mid')) return false;
    i = j;
  }
  return true;
}
const vowels = w => w.filter(V).length;
/* Clean-up that every speaker does without noticing. */
function tidy(w) {
  const o = [];
  for (const p of w) {
    const q = o[o.length - 1];
    if (q && C(p) && p === q) continue;                                   // no doubled consonants
    if (q && V(p) && V(q) && b(p) === b(q)) { if (st(p)) o[o.length - 1] = p; continue; }
    if (q && V(p) && b(q) === 'ə') { o[o.length - 1] = st(q) ? like(q, b(p)) : p; continue; }
    if (q && V(q) && b(p) === 'ə') continue;
    o.push(p);
  }
  if (!o.some(st)) { const i = o.findIndex(V); if (i >= 0) o[i] += 'ˈ'; }
  return o;
}
const map = f => w => w.map((p, i) => f(p, i, w) ?? p);
const inter = (w, i) => V(w[i - 1]) && V(w[i + 1]);
const swap = (t, when) => map((p, i, w) => t[b(p)] && when(p, i, w) ? like(p, t[b(p)]) : p);

/* Every rule is a change known from real languages. `phase` keeps their order plausible;
   `real` is a real-world example of the same change. */
I.RULES = {
  shift: { phase: 1, tongues: 'A', name: 'Hard stops turn breathy', what: 'p, t and k become f, th and kh, unless an s comes first.', real: 'Latin pater, English father',
    f: swap({ p: 'f', t: 'θ', k: 'x' }, (p, i, w) => b(w[i - 1]) !== 's' && !(C(w[i - 1]) && !SON.has(w[i - 1])) && !(C(w[i + 1]) && !SON.has(w[i + 1]))) },
  soften: { phase: 1, name: 'Stops soften between vowels', what: 'Between two vowels, p, t and k are voiced to b, d and g.', real: 'Latin vita, Spanish vida',
    f: swap({ p: 'b', t: 'd', k: 'g' }, (p, i, w) => inter(w, i)) },
  soft2: { phase: 2.4, name: 'Voiced stops leak air', what: 'Between vowels, b, d and g loosen to v, dh and gh.', real: 'Latin habere, Italian avere',
    f: swap({ b: 'v', d: 'ð', g: 'ɣ' }, (p, i, w) => inter(w, i)) },
  umlaut: { phase: 1.6, name: 'Vowels lean forward', what: 'a, o and u shift towards an i or y sound waiting in the next syllable.', real: 'the reason English has foot but feet',
    f: map((p, i, w) => { const t = { a: 'e', o: 'ø', u: 'y' }[b(p)]; if (!t) return p; let j = i + 1; while (C(w[j]) && b(w[j]) !== 'j') j++; return j > i + 1 && ['i', 'j'].includes(b(w[j])) ? like(p, t) : p; }) },
  soften_k: { phase: 2, name: 'K and g go soft', what: 'k becomes ch and g becomes j in front of a front vowel.', real: 'Latin centum, Italian cento',
    f: swap({ k: 'tʃ', g: 'dʒ' }, (p, i, w) => front(w[i + 1]) && b(w[i - 1]) !== 's') },
  sk: { phase: 2.2, name: 'Sk becomes sh', what: 'The cluster sk melts into a single sh.', real: 'Old English scip, English ship',
    f: w => { const o = []; for (let i = 0; i < w.length; i++) if (w[i] === 's' && w[i + 1] === 'k') { o.push('ʃ'); i++; } else o.push(w[i]); return o; } },
  zed: { phase: 2, name: 'S starts to buzz', what: 'Between vowels, s becomes z.', real: 'English house, but houses',
    f: swap({ s: 'z' }, (p, i, w) => inter(w, i)) },
  rho: { phase: 3, needs: 'zed', name: 'Z becomes r', what: 'The buzzing z curls into an r.', real: 'Latin flos, but floris',
    f: swap({ z: 'r' }, () => true) },
  dull: { phase: 2.8, name: 'Weak vowels go dull', what: 'Vowels that fall off the beat, next to a stressed one, fade to a plain "uh", written e.', real: 'the last vowel of English sofa',
    f: w => { const v = w.map((p, i) => V(p) ? i : -1).filter(i => i >= 0), s = v.findIndex(i => st(w[i])); return w.map((p, i) => { const k = v.indexOf(i); return k > 0 && (Math.abs(k - s) % 2 === 1 || k === v.length - 1 && k !== s) ? 'ə' : p; }); } },
  final: { phase: 3.6, needs: 'dull', name: 'Endings fall silent', what: 'A dull vowel at the very end of a word is no longer said.', real: 'Old English nama, English name',
    f: w => { if (b(w[w.length - 1]) !== 'ə' || vowels(w) < 2) return w; const o = w.slice(0, -1); return legal(tidy(o)) ? o : w; } },
  syncope: { phase: 4.2, needs: 'dull', name: 'Middles collapse', what: 'A dull vowel inside a word drops out when its neighbours can close the gap.', real: 'English chocolate, said "choclit"',
    f: w => { for (let i = 1; i < w.length - 1; i++) if (b(w[i]) === 'ə' && !st(w[i]) && C(w[i - 1]) && C(w[i + 1])) { const o = [...w.slice(0, i), ...w.slice(i + 1)]; if (legal(o)) return tidy(o); } return w; } },
  gh: { phase: 4, needs: 'soft2', name: 'Gh fades away', what: 'The throaty gh is dropped altogether.', real: 'Old English regn, English rain',
    f: w => tidy(w.filter(p => p !== 'ɣ')) },
  hloss: { phase: 3.4, name: 'H is dropped', what: 'h disappears wherever it stood.', real: 'Latin hora, Italian ora',
    f: w => tidy(w.filter(p => p !== 'h')) },
  kh: { phase: 4.5, needs: 'shift', name: 'Kh weakens to h', what: 'The rasping kh relaxes to h, and is lost before a consonant or at the end.', real: 'the silent gh in English night',
    f: w => tidy(w.flatMap((p, i) => p !== 'x' ? [p] : V(w[i + 1]) ? ['h'] : [])) },
  lvoc: { phase: 4.4, name: 'L melts into the vowel', what: 'After a or o and before a consonant, l turns into a u glide.', real: 'Latin alter, French autre',
    f: w => { const o = []; for (let i = 0; i < w.length; i++) { if (w[i] === 'l' && ['a', 'o'].includes(b(w[i - 1])) && C(w[i + 1])) { o[o.length - 1] = like(w[i - 1], 'au'); continue; } o.push(w[i]); } return o; } },
  nasal: { phase: 4.6, name: 'N copies its neighbour', what: 'n becomes m before p, b, f and v, and ng before k and g.', real: 'Latin in + possibilis, impossibilis',
    f: map((p, i, w) => p === 'n' ? 'pbfvm'.includes(w[i + 1] || '?') ? 'm' : 'kgx'.includes(w[i + 1] || '?') ? 'ŋ' : p : p) },
  plug: { phase: 4.8, needs: 'syncope', name: 'A new stop slips in', what: 'Between m and l or r a b appears; between n and l or r, a d.', real: 'Old English thunor, English thunder',
    f: w => w.flatMap((p, i) => i && V(w[i - 1]) && 'lr'.includes(w[i + 1] || '?') && V(w[i + 2]) ? p === 'm' ? ['m', 'b'] : p === 'n' ? ['n', 'd'] : [p] : [p]) },
  chain: { phase: 5, name: 'Stressed vowels climb', what: 'In open stressed syllables e rises to i, o to u, while i and u break into ai and au.', real: 'the shift that made English mine and house',
    f: map((p, i, w) => st(p) && (C(w[i + 1]) && V(w[i + 2]) || i === w.length - 1) ? like(p, { e: 'i', o: 'u', i: 'ai', u: 'au' }[b(p)] || b(p)) : p) },
  breakv: { phase: 3.2, not: 'chain', name: 'Stressed vowels split', what: 'In open stressed syllables e becomes ie and o becomes uo.', real: 'Latin bonus, Italian buono',
    f: map((p, i, w) => st(p) && C(w[i + 1]) && V(w[i + 2]) ? like(p, { e: 'ie', o: 'uo' }[b(p)] || b(p)) : p) },
  flat: { phase: 5.4, name: 'Glides flatten', what: 'ai becomes e and au becomes o.', real: 'Latin aurum, Italian oro',
    f: map(p => V(p) ? like(p, { ai: 'e', au: 'o' }[b(p)] || b(p)) : p) },
  unround: { phase: 5, needs: 'umlaut', name: 'Lips relax', what: 'ö becomes e and ü becomes i.', real: 'Old English mys, English mice',
    f: map(p => V(p) ? like(p, { ø: 'e', y: 'i' }[b(p)] || b(p)) : p) },
  th: { phase: 5.2, name: 'Th hardens', what: 'th becomes t and dh becomes d.', real: 'English thing, German Ding',
    f: swap({ θ: 't', ð: 'd' }, () => true) },
  wv: { phase: 3.8, name: 'W becomes v', what: 'Lips meet teeth, and every w turns into v.', real: 'how German says Wasser',
    f: swap({ w: 'v' }, (p, i, w) => V(w[i + 1])) },
  meta: { phase: 4.7, name: 'R trades places', what: 'After a consonant, r and the short vowel behind it swap, if another consonant follows.', real: 'Old English bridd, English bird',
    f: w => { const o = [...w]; for (let i = 1; i < o.length - 2; i++) if (o[i] === 'r' && C(o[i - 1]) && V(o[i + 1]) && b(o[i + 1]).length === 1 && C(o[i + 2]) && !C(o[i + 3]) && !SON.has(o[i + 2])) { const t = [...o]; t[i] = o[i + 1]; t[i + 1] = 'r'; if (legal(t)) return t; } return w; } },
  devoice: { phase: 5.5, name: 'Final sounds lose their voice', what: 'At the end of a word b, d, g, v and z harden to p, t, k, f and s.', real: 'German Hund, said "hunt"',
    f: w => { const t = { b: 'p', d: 't', g: 'k', v: 'f', z: 's', ð: 'θ', dʒ: 'tʃ' }[w[w.length - 1]]; return t ? [...w.slice(0, -1), t] : w; } },
  climb: { phase: 5.7, name: 'Last letters fall silent', what: 'mb at the end of a word is said as plain m, and nd as n.', real: 'English lamb and climb',
    f: w => { const n = w.length; return w[n - 2] === 'm' && w[n - 1] === 'b' || w[n - 2] === 'n' && w[n - 1] === 'd' ? w.slice(0, -1) : w; } }
};

I.apply = (id, w) => { const o = tidy(I.RULES[id].f(w)); return legal(o) ? o : w; };
I.same = (x, y) => x.join('.') === y.join('.');
I.legal = legal; I.isV = V; I.bare = b; I.tidy = tidy; I.vowels = vowels;

/* ---------- vocabulary ---------- */
I.HEADS = ['river', 'mouth', 'ford', 'hill', 'cape', 'bay', 'wood', 'marsh', 'field', 'home', 'stone', 'island'];
I.MODS = ['grey', 'black', 'white', 'red', 'green', 'cold', 'salt', 'long', 'wind', 'seal', 'gull', 'heron', 'goat', 'bee', 'owl', 'oak', 'apple', 'wolf', 'salmon', 'crow', 'moon', 'smoke', 'bread', 'bell'];
const pickW = (R, o) => { const k = Object.keys(o), s = k.reduce((a, x) => a + o[x], 0); let r = R() * s; for (const x of k) if ((r -= o[x]) < 0) return x; return k[0]; };
const dist = I.dist = (x, y) => { // edit distance, vowels cheap against vowels
  const D = Array.from({ length: x.length + 1 }, (_, i) => [i]); for (let j = 1; j <= y.length; j++) D[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) { const p = b(x[i - 1]), q = b(y[j - 1]);
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (p === q ? 0 : V(p) && V(q) ? .45 : V(p) !== V(q) ? 1.6 : 1)); }
  return D[x.length][y.length]; };

I.makeLexicon = function (R, tongue) {
  const jit = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v * (.25 + R() * 1.5)]));
  const A = tongue === 'A';
  const on = jit(A ? { p: 3, t: 3, k: 4, b: 1.5, d: 1, g: 1, s: 2.4, m: 3, n: 2.4, l: 2.6, r: 2, w: 1.6, h: 1.4 } : { b: 3, d: 2.4, g: 2.4, f: 2, θ: 1.6, s: 2, ʃ: 1.4, h: 2, v: 1.6, l: 2, r: 2, m: 1.8, n: 1.4, k: 2.4, t: 1.6 });
  const mid = jit(A ? { p: 2, t: 3, k: 3, b: 1, d: 1, g: 1, s: 2, m: 2, n: 3, l: 3.4, r: 3.4, w: .6 } : on);
  const vs = jit(A ? { a: 4, e: 3, i: 3, o: 3, u: 2 } : { a: 3, e: 2.4, i: 2.4, o: 2.4, u: 2, ø: 1, y: .7 });
  const clA = [['t', 'r'], ['k', 'r'], ['p', 'l'], ['s', 'k'], ['b', 'r'], ['s', 't']], clB = [['s', 'k'], ['g', 'r'], ['b', 'r'], ['s', 't'], ['d', 'r'], ['f', 'l'], ['k', 'l'], ['s', 'n']];
  const coda = [['l', 'm'], ['r', 'n'], ['l', 'f'], ['s', 'k'], ['n', 'd'], ['r', 'k'], ['l', 'd'], ['r', 'm']], fin = jit({ r: 3, n: 3, l: 2.4, m: 1.6, k: 2, s: 1.6, d: 1.6, g: 1.4, ŋ: 1, θ: 1, f: 1, v: .8 });
  const lex = {}, used = [];
  for (const g of [...I.HEADS, ...I.MODS]) {
    let w, tries = 0;
    do {
      const c1 = () => R() < .16 ? (A ? clA : clB)[Math.floor(R() * (A ? clA : clB).length)] : [pickW(R, on)];
      if (A) w = [...c1(), pickW(R, vs), pickW(R, mid), pickW(R, vs), ...(R() < .16 ? [pickW(R, { n: 3, r: 2, s: 2, l: 2 })] : [])];
      else w = [...c1(), pickW(R, vs), ...(R() < .34 ? coda[Math.floor(R() * coda.length)] : [pickW(R, fin)])];
    } while (++tries < 200 && (!legal(w) || used.some(u => dist(u, w) < (A ? 1.4 : 1.2))));
    used.push(w); w = [...w]; w[w.findIndex(V)] += 'ˈ'; lex[g] = w;
  }
  return lex;
};
/* Join two words under one stress. The older people stress the last vowel but one, or the first. */
I.join = function (x, y, stress) {
  let w = [...x, ...y].map(b), v = w.map((p, i) => V(p) ? i : -1).filter(i => i >= 0);
  const at = stress === 'first' || v.length < 2 ? v[0] : v[v.length - 2];
  w[at] += 'ˈ';
  let o = tidy(w);
  if (!legal(o)) { // speakers insert a vowel to break an awkward join
    const k = x.length; w = [...x, 'ə', ...y].map(b); v = w.map((p, i) => V(p) ? i : -1).filter(i => i >= 0 && w[i] !== 'ə'); w[stress === 'first' ? v[0] : v[Math.max(0, v.length - 2)]] += 'ˈ'; o = tidy(w);
  }
  return o;
};
/* The newcomers reshape a borrowed name to fit their own mouths. */
I.adopt = function (w) {
  const t = { p: 'b', x: 'h', ð: 'd', ɣ: 'g', w: 'v', z: 's', tʃ: 'ʃ', dʒ: 'ʃ', j: 'j', ie: 'e', uo: 'o' };
  let o = w.map(p => { const q = b(p); return t[q] ? like(p, t[q]) : p; });
  const i = o.findIndex(V); o = o.map(b); o[i] += 'ˈ';
  if (V(o[o.length - 1]) && vowels(o) > 1 && !st(o[o.length - 1])) { const c = o.slice(0, -1); if (legal(tidy(c))) o = c; }
  o = tidy(o); return legal(o) ? o : w;
};

/* ---------- writing ---------- */
const LET = { θ: 'th', ð: 'dh', x: 'kh', ɣ: 'gh', ʃ: 'sh', tʃ: 'ch', dʒ: 'j', ŋ: 'ng', j: 'y', ə: 'e', ø: 'ö', y: 'ü' };
I.spell = w => { let s = ''; w.forEach((p, i) => { const q = b(p); s += q === 'ŋ' && ['k', 'g'].includes(w[i + 1]) ? 'n' : q === 'k' && !front(w[i + 1] || 'e') && w[i - 1] !== 's' && w[i + 1] !== 'ə' ? 'c' : LET[q] || q; }); return s; };
I.Spell = w => { const s = I.spell(w); return s[0].toUpperCase() + s.slice(1); };
I.ipa = w => { // stress mark goes before the syllable
  const k = w.findIndex(st), n = vowels(w); if (n < 2) return w.map(b).join('');
  let i = k; if (i > 0 && C(w[i - 1])) { i--; if (i > 0 && C(w[i - 1]) && runOk([w[i - 1], w[i]], 'start')) i--; if (w.slice(0, i).every(C)) i = 0; }
  return w.map((p, j) => (j === i ? 'ˈ' : '') + b(p)).join('');
};

/* Choose which changes happen in one language, in an order that could have happened. */
I.schedule = function (R, tongue, from, to, want) {
  const ids = Object.keys(I.RULES).filter(k => (I.RULES[k].tongues || tongue) === tongue), got = new Set(tongue === 'A' ? ['dull', 'final', 'syncope'] : ['dull', 'final']);
  if (tongue === 'A') got.add(R() < .4 ? 'shift' : 'soften');
  let guard = 0;
  while (got.size < want && guard++ < 300) {
    const k = ids[Math.floor(R() * ids.length)], r = I.RULES[k];
    if (r.needs && !got.has(r.needs) || r.not && got.has(r.not) || [...got].some(g => I.RULES[g].not === k)) continue;
    if (k === 'soften' && got.has('shift') || k === 'shift' && got.has('soften')) continue;
    got.add(k);
  }
  I.spare = ids.filter(k => !got.has(k));
  const key = {}; for (const k of got) key[k] = I.RULES[k].phase + (R() - .5) * .9;
  for (const k of got) { const n = I.RULES[k].needs; if (n && key[k] <= key[n]) key[k] = key[n] + .1; }
  const list = [...got].sort((x, y) => key[x] - key[y]);
  return list.map((id, i) => ({ id, tongue, y: Math.round(from + (to - from) * (i + .15 + R() * .7) / list.length) }));
};
}
