/* Year, selection, panels and controls. */
{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), MAX = 2026, ORDER = ['south', 'north', 'north-east'];
const yr = y => y < 0 ? `${-y} BCE` : y < 1000 ? `${y} CE` : String(y);
const LANG = { ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', hi: 'Hindi', pa: 'Punjabi', as: 'Assamese', bn: 'Bengali', mni: 'Meitei' }, HOW = { own: 'A', abroad: 'B', rename: 'A', official: 'A' };
let M, D, id, MIN, PLACES, POWERS, EVENTS, WAYS, byName, all, year = MAX, sel, tab = 'name', hits = null, mark = null, playing = false, intro = true, dirty = true, clock = 0, acc = 0, last = 0, seen = -1;
const PLAY = '<svg viewBox="0 0 20 20"><path d="M4 1l14 9-14 9z"/></svg>', STOP = '<svg viewBox="0 0 20 20"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg>';
/* The phone's or computer's own voices, if it has one for the language. */
let voices = []; const load = () => { try { voices = speechSynthesis.getVoices(); if (tab === 'name' && M) panel(); } catch (e) {} };
const voice = l => voices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(l));

/* ---------- citations ---------- */
const link = key => { const [b, e] = key.split(':'), S = SOURCES[b], u = b === 'pl' && e ? 'https://pleiades.stoa.org/places/' + e : S.u; return { u, t: b === 'pl' ? 'Pleiades' + (e ? ', place ' + e : '') : b === 'hj' ? 'Hobson-Jobson' + (e ? `, “${e.replace(/_/g, ' ')}”` : '') : S.t, by: S.k === 'Encyclopedia pages' ? 'Wikipedia' : b === 'hj' ? 'Yule and Burnell, 1903' : b === 'pl' ? '' : `${S.a}, ${S.y}` }; };
const refs = () => { const list = []; return { list, c: s => s ? `<sup class="ct">${s.split(' ').map(k => { let i = list.indexOf(k); if (i < 0) i = list.push(k) - 1; return `<a href="${esc(link(k).u)}" title="${esc(link(k).t)}">${i + 1}</a>`; }).join(' ')}</sup>` : '', out: () => `<h3>Sources</h3><ol class="refs">${list.map(k => { const l = link(k); return `<li><a href="${esc(l.u)}">${esc(l.t)}</a>${l.by ? `. ${esc(l.by)}` : ''}</li>`; }).join('')}</ol>` }; };
const inline = s => `<span class="src1">Source: ${s.split(' ').map(k => `<a href="${esc(link(k).u)}">${esc(link(k).t)}${link(k).by === 'Wikipedia' ? ' (Wikipedia)' : ''}</a>`).join('; ')}</span>`;

function nameCard() {
  const o = sel, R = refs(), f = formAt(o, year), h = intro ? ['<p class="intro">These are real names, with roughly when each one was recorded. Tap any place to see what it used to be called and who changed it, or press play to watch the centuries go by. The small numbers lead to the sources.</p>'] : [];
  if (!f) h.push(`<h2>${esc(o.n)}</h2><p class="meta">Nothing on this map records a name here by ${yr(year)}. The first is ${esc(o.f[0][1])}.</p><div class="said"><button class="btn" data-year="${o.f[0][0]}">Go to ${o.f[0][4] ? 'about ' : ''}${esc(yr(o.f[0][0]))}</button></div>`);
  else { const P = o.t === 'town' && M && M.ruler(o, year), [l, nat] = o.na || []; h.push(`<h2 class="${HOW[f[2]]}">${esc(f[1])}</h2>`);
    if (f[1] !== o.n) h.push(`<p class="meta">Now ${esc(o.n)}</p>`);
    if (nat) h.push(`<p class="native"><span lang="${l}">${nat}</span> <span class="meta" lang="en" style="font-size:15px">in ${LANG[l]}</span></p>`);
    if (l && voice(l)) h.push(`<div class="said"><button class="btn" data-say="1">Hear it in ${LANG[l]}</button></div>`);
    if (P) h.push(`<p class="meta" style="margin-top:12px"><span class="dot" style="background:${P.c}"></span>In ${yr(year)}: ${esc(P.n.startsWith('India,') ? 'newly independent India' : powerName(P, year))}${typeof P.p.find(q => q[0] <= year && year < q[1])[2][0] === 'string' ? '' : ', roughly'}</p>`); }
  h.push(`<p class="says"><b>Meaning.</b> ${esc(o.means)}${R.c(o.mc)}</p>`);
  if (o.lore) h.push(`<p class="note">${esc(o.lore)}</p>`);
  if (o.more) h.push(`<p class="note">${esc(o.more)}</p>`);
  if (o.tale) h.push(`<p class="note sun"><b>The story people tell.</b> ${esc(o.tale[0])}<br><b>What the record says.</b> ${esc(o.tale[1])}${R.c(o.tale[2])}</p>`);
  h.push(`<h3>${o.f.length === 1 ? 'One name throughout' : 'How it was written'}</h3><ol class="st">`);
  o.f.forEach(s => h.push(`<li class="${HOW[s[2]]} ${s[0] > year ? 'later' : ''} ${s === f ? 'now' : ''}"><span class="y">${s[4] ? '~' : ''}${yr(s[0])}</span><i></i><div><span class="w">${esc(s[1])}</span><p>${s[4] ? `<span class="meta">${esc(s[4])}.</span> ` : ''}${esc(s[3])}${R.c(s[5])}</p></div></li>`));
  h.push(`</ol><p class="meta">Blue is a local name. Pink is one written by outsiders. Between records, the map keeps showing the last one.</p>`);
  h.push(R.out());
  h.push(`<h3>Every name in ${yr(year)}</h3><ul class="all">${PLACES.filter(p => formAt(p, year)).map(p => [formAt(p, year)[1], p]).sort((a, b) => a[0].localeCompare(b[0])).map(([t, p]) => `<li><button class="w" data-go="${p.id}">${esc(t)}</button></li>`).join('')}</ul>`);
  h.push(`<p class="src"><a href="https://aadityah24.github.io/worn-names/places/">Every place on its own page</a></p>`);
  return h.join('');
}
const chronicle = () => playing ? `<div class="live">${feed().slice(-6).reverse().map(([y, t, d]) => `<p><b>${d ? '~' : ''}${yr(y)}</b>${esc(t)}</p>`).join('') || `<p>${yr(year)}</p>`}</div>` : EVENTS.map((e, i) => `<button class="row ${e[0] > year ? 'later' : ''}" data-ev="${i}"><span>${yr(e[0])}</span><span>${esc(e[1])}${e[3] ? ` <span class="meta">(${esc(e[3])})</span>` : ''}</span></button><p class="evsrc">${inline(e[4])}</p>`).join('');
const feed = () => all.filter(e => e[0] <= year);
const ways = () => '<p class="lead">How names change here, with examples you can see on the map.</p>' + WAYS.map((w, i) => `<div class="rule"><h3>${esc(w[0])}</h3><p>${esc(w[1])}</p><p class="ex w">${esc(w[2])}</p><p class="evsrc">${inline(w[4])}</p><button class="btn ${mark === 'w' + i ? 'on' : ''}" data-way="${i}">Show ${w[3].length === 1 ? 'it' : `these ${w[3].length}`} on the map</button></div>`).join('');
const powers = () => '<p class="lead">The shaded areas are my own rough sketches of where each power was strongest, drawn as overlapping circles. They are not borders: most of these kingdoms had none that anyone could draw, and rule faded with distance. Only the modern states have real outlines.</p>' + POWERS.map((P, i) => { const a = P.p[0][0], b = P.p[P.p.length - 1][1], on = year >= a && year < b; return `<div class="rule" ${on ? '' : 'style="opacity:.6"'}><h3><span class="dot" style="background:${P.c}"></span>${esc(P.n)}</h3><p class="meta">${esc(P.y)}${P.cap ? `. Capital: ${esc(P.cap)}` : ''}</p><p>${esc(P.s)}</p><p class="evsrc">${inline(P.src)}</p><button class="btn ${mark === 'p' + i ? 'on' : ''}" data-pow="${i}">Show on the map</button></div>`; }).join('') ;
const sources = () => { const g = {}; for (const k in SOURCES) (g[SOURCES[k].k] = g[SOURCES[k].k] || []).push(k); return `<p class="lead">Every name, date, story and kingdom in this app points to one of these. Where a source is an encyclopedia page, treat it as a good place to start and not the last word. Where I found nothing, the card says so.</p>${D.note ? `<p class="note">${esc(D.note)}</p>` : ''}<p class="note">The shaded areas of older kingdoms are rough sketches made for this app. They come from no source. Modern state and national boundaries follow the Survey of India, the standard for maps published in India, and are simplified for display. Other countries draw some of these borders differently.</p>` + ['Older books, out of copyright', 'Datasets', 'Papers and news', 'Encyclopedia pages'].map(k => `<h3>${k}</h3><ul class="bib">${g[k].map(i => { const S = SOURCES[i]; return `<li><a href="${esc(S.u)}">${esc(S.t)}</a>. ${esc(S.a)}, ${esc(S.y)}.${S.n ? ` <span class="meta">${esc(S.n)}</span>` : ''}</li>`; }).join('')}</ul>`).join('') + '<h3>Licences</h3><p>Text drawn from Wikipedia is used under CC BY-SA 4.0. Pleiades data is CC BY 3.0. Natural Earth and NOAA data are in the public domain. Boundaries are based on Survey of India digital data. The older books are out of copyright and come from Project Gutenberg.</p>'; };
function panel(top) { const b = $('body'), y = b.scrollTop, a = document.activeElement, key = b.contains(a) && Object.entries(a.dataset)[0]; b.innerHTML = { name: nameCard, log: chronicle, ways, powers, sources }[tab](); b.scrollTop = top ? 0 : y; if (key) b.querySelector(`[data-${key[0]}="${key[1]}"]`)?.focus({ preventScroll: true }); document.querySelectorAll('nav [data-t]').forEach(n => n.setAttribute('aria-selected', n.dataset.t === tab)); }
function to(el) { if (el) $('body').scrollTop = el.offsetTop - $('body').offsetTop - 60; }
function setTab(t) { tab = t; intro = false; hits = mark = null; dirty = true; panel(true); if (t === 'log' && year < MAX && !playing) to([...document.querySelectorAll('.row:not(.later)')].pop()); }
function setYear(y, light) { year = Math.max(MIN, Math.min(MAX, Math.round(y))); $('scrub').value = year; $('scrub').setAttribute('aria-valuetext', yr(year)); $('scrub').style.setProperty('--p', (year - MIN) / (MAX - MIN) * 100 + '%'); $('year').textContent = yr(year); dirty = true; if (!light && tab !== 'log') panel(); if (!light && tab === 'log' && !playing) document.querySelectorAll('.row').forEach((r, i) => r.classList.toggle('later', EVENTS[i][0] > year)); }
function select(o, move) { sel = o; intro = false; hits = mark = null; tab = 'name'; dirty = true; if (move) M.look(o); panel(true); }
function play(on) { playing = on; $('play').innerHTML = on ? STOP : PLAY; $('play').setAttribute('aria-label', on ? 'Pause' : 'Play the history'); if (on) { intro = false; $('app').classList.remove('tall'); if (year >= MAX) setYear(MIN, true); hits = mark = null; if (tab !== 'name') tab = 'log'; if (year === MIN) tab = 'log'; seen = -1; panel(true); clock = performance.now(); } else setTab(tab); }
function frame(n) { if (M) { if (playing) { acc += Math.min(100, n - clock) * (year < 1450 ? .036 : .015); clock = n; if (acc >= 1) { const s = Math.floor(acc); acc -= s; setYear(year + s, true); if (year >= MAX) play(false); else if (tab === 'log') { const c = feed().length; if (c !== seen) { seen = c; panel(true); } } else if (tab === 'name' && n - last > 700) { last = n; panel(); } } } if (dirty) { dirty = false; M.draw(year, sel, hits, playing); } } requestAnimationFrame(frame); }

$('body').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go) return select(PLACES[+d.go], true);
  if (d.year) return setYear(+d.year);
  if (d.say) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sel.na[1]); u.voice = voice(sel.na[0]); u.lang = u.voice.lang; u.rate = .85; speechSynthesis.speak(u); } catch (x) { b.textContent = 'No sound in this browser'; } return; }
  if (d.ev) { const v = EVENTS[+d.ev]; setYear(v[0]); hits = { ids: v[2].map(n => byName[n].id) }; if (v[2].length === 1) { sel = byName[v[2][0]]; M.look(sel); } panel(); $('body').querySelector(`[data-ev="${d.ev}"]`).classList.add('sel'); }
  if (d.way) { mark = 'w' + d.way; hits = { ids: WAYS[+d.way][3].map(n => byName[n].id) }; setYear(MAX); }
  if (d.pow) showPower(+d.pow);
  if (d.ev || d.way || d.pow) { $('app').classList.remove('tall'); dirty = true; } });
function showPower(i) { const P = POWERS[i], big = P.p[P.p.length > 1 ? P.p.reduce((m, q, i) => q[2].length > P.p[m][2].length ? i : m, 0) : 0]; mark = 'p' + i; hits = { power: P }; setYear(Math.min(MAX, Math.max(big[0], Math.floor((big[0] + Math.min(MAX, big[1])) / 2)))); }
document.querySelector('nav').addEventListener('click', e => { const t = e.target.dataset.t; if (t) setTab(t); });
$('grow').onclick = () => { const on = $('app').classList.toggle('tall'); $('grow').setAttribute('aria-label', on ? 'Make this panel shorter' : 'Make this panel taller'); };
$('scrub').oninput = e => { if (playing) play(false); hits = mark = null; setYear(+e.target.value); }; $('play').onclick = () => play(!playing);
$('zin').onclick = () => { M.zoom(1.5); dirty = true; }; $('zout').onclick = () => { M.zoom(1 / 1.5); dirty = true; };
const cv = $('cv'), pts = new Map(); let moved = 0, gap = 0; const loc = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, loc(e)); if (pts.size === 1) moved = 0; gap = 0; });
cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId) || !M) return; const p = pts.get(e.pointerId), q = loc(e), n = pts.size; moved += Math.hypot(q[0] - p[0], q[1] - p[1]); pts.set(e.pointerId, q); if (moved < 6) return; M.pan((q[0] - p[0]) / n, (q[1] - p[1]) / n); if (n === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) M.zoom(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = d; } dirty = true; });
const up = e => { if (pts.delete(e.pointerId) && e.type === 'pointerup' && moved < 6 && M) { const q = M.pick(...loc(e)); if (q && q.o) select(q.o); else if (q) { if (playing) play(false); setTab('powers'); mark = 'p' + POWERS.indexOf(q.P); hits = { power: q.P }; panel(); const el = $('body').querySelector(`[data-pow="${POWERS.indexOf(q.P)}"]`); $('body').scrollTop = el.parentNode.offsetTop - $('body').offsetTop - 4; dirty = true; } } gap = 0; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); if (!M) return; M.zoom(Math.exp(-e.deltaY * .0016), ...loc(e)); dirty = true; }, { passive: false });
cv.addEventListener('keydown', e => { const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (k) { M.pan(...k); dirty = true; e.preventDefault(); } if (e.key === '+' || e.key === '=') $('zin').click(); if (e.key === '-') $('zout').click(); });

/* ---------- choosing a map ---------- */
const at = y => (y - MIN) / (MAX - MIN) * 100;
const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
let turn = 0; const HOME = document.title;
async function choose(next, st) {
  const mine = ++turn; if (playing) play(false); id = next; $('pick').value = id; const isle = id === 'island'; document.title = isle ? 'The worn island' : fromHash() ? `Old place names of ${MAPS[id].title}: Worn names` : HOME;
  $('app').hidden = isle; $('isle').hidden = !isle;
  if (isle) { if (!$('isle').querySelector('iframe')) { const f = document.createElement('iframe'); f.src = 'island/index.html'; f.title = 'The worn island'; $('isle').append(f); } return; }
  D = MAPS[id]; ({ places: PLACES, powers: POWERS, events: EVENTS, ways: WAYS } = D); MIN = D.start; byName = Object.fromEntries(PLACES.map(p => [p.n, p])); PLACES.forEach((p, i) => p.id = i); M = null; hits = mark = null; intro = !st;
  const ch = PLACES.flatMap(p => p.f.slice(1).map((f, i) => [f[0], f[2] === 'abroad' ? `Outsiders write ${p.f[i][1]} as ${f[1]}.` : f[2] === 'own' ? `${p.f[i][2] === 'abroad' ? 'The local form of ' + p.f[i][1] + ' is' : p.f[i][1] + ' is recorded as'} ${f[1]}.` : `${p.f[i][1]} is renamed ${f[1]}.`, f[4]]).filter((c, i) => p.f[i][1] !== p.f[i + 1][1]));
  all = [...EVENTS.map(e => [e[0], e[1], e[3]]), ...ch].sort((a, b) => a[0] - b[0]);
  sel = st && PLACES[st.sel] || byName[D.open]; tab = st && st.tab || 'name'; $('scrub').min = MIN; $('load').hidden = false; $('load').textContent = 'Unrolling the map…';
  $('marks').innerHTML = EVENTS.map(e => `<i style="left:${at(e[0])}%"></i>`).join('') + D.marks.map(([y, t]) => `<span style="left:${at(y)}%">${t}</span>`).join(''); setYear(st && st.year !== undefined ? st.year : MAX); panel(true);
  try { const im = new Image(); im.src = `maps/${id}.jpg`; await Promise.all([im.decode(), globalThis.GEO && GEO[id] ? 0 : script(`maps/${id}-geo.js`)]); if (mine !== turn) return; M = makeMap(cv, im, D, GEO[id]); M.resize(); $('load').hidden = true; dirty = true; if (tab === 'name') panel(); } catch (e) { if (mine === turn) $('load').textContent = 'The map picture did not load. The names and dates still work.'; }
}
$('pick').onchange = e => { history.replaceState(null, '', '#' + e.target.value); choose(e.target.value); };
/* An address can name a map, a place and a year: #south/Chennai/1660 */
const parts = () => { try { return decodeURIComponent(location.hash.slice(1)).split('/'); } catch (e) { return ['']; } };
const fromHash = () => { const h = parts()[0]; return MAPS[h] || h === 'island' ? h : null; };
const spot = () => { const [m, n, y] = parts(), i = MAPS[m] && n ? MAPS[m].places.findIndex(p => p.n === n) : -1; return i < 0 ? null : { sel: i, tab: 'name', year: y && isFinite(y) ? +y : MAX }; };
addEventListener('hashchange', () => { const h = fromHash(), s = spot(); if (!h) return; if (h !== id) choose(h, s); else if (s) { if (playing) play(false); setYear(s.year, true); select(PLACES[s.sel], !!M); } });

/* ---------- search ---------- */
const lit = (t, q) => { const i = t.toLowerCase().indexOf(q.toLowerCase()); return i < 0 || !q ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
let found = [];
function find() { const q = $('q').value.trim(), r = findNames(q); found = r.hits;
  $('said').textContent = !q ? 'Any name, old or new, on all three maps.' : !found.length ? 'No name like that on these maps.' : r.near ? 'No exact match. Did you mean:' : found.length === 1 ? '1 match' : found.length === 30 ? 'First 30 matches' : `${found.length} matches`;
  $('out').innerHTML = found.map((e, i) => `<li><button type="button" data-i="${i}"><span class="w"${e.lang ? ` lang="${e.lang}"` : ''}>${lit(e.text, q)}</span><small>${e.power !== undefined ? 'Power, ' + esc(e.when) : `${e.text !== e.now ? `Now ${esc(e.now)}. ` : ''}${e.note ? 'Mentioned on this card' : e.year === null ? 'Modern name' : `${e.about ? 'About' : 'From'} ${yr(e.year)}`}`} · ${esc(MAPS[e.map].title)}</small></button></li>`).join(''); $('out').scrollTop = 0; }
function seek(on) { $('find').hidden = !on; $('seek').setAttribute('aria-expanded', on); if (on) { find(); $('q').focus(); $('q').select(); } }
async function go(e) { seek(false); if (playing) play(false); const y = e.year === null || e.year === undefined ? MAX : e.year;
  if (e.map !== id) { history.replaceState(null, '', '#' + e.map); await choose(e.map, { sel: e.place, year: y, tab: e.power === undefined ? 'name' : 'powers' }); if (id !== e.map) return; } else setYear(y, true);
  if (e.power === undefined) select(PLACES[e.place], !!M); else { setTab('powers'); showPower(e.power); to($('body').querySelector(`[data-pow="${e.power}"]`).closest('.rule')); } dirty = true; $('seek').focus({ preventScroll: true }); }
$('seek').onclick = () => seek($('find').hidden); $('q').oninput = find;
$('out').onclick = e => { const b = e.target.closest('button'); if (b) go(found[+b.dataset.i]); };
$('find').addEventListener('keydown', e => { const bs = [...$('out').querySelectorAll('button')], i = bs.indexOf(document.activeElement);
  if (e.key === 'Escape') { seek(false); $('seek').focus(); } else if (e.key === 'Enter' && i < 0) { if (found[0] && !e.isComposing) { e.preventDefault(); go(found[0]); } }
  else if (e.key === 'ArrowDown' && bs.length) { e.preventDefault(); bs[Math.min(bs.length - 1, i + 1)].focus(); } else if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); (bs[i - 1] || $('q')).focus(); } });
addEventListener('keydown', e => { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.key === '/' && e.target.id === 'scrub') { e.preventDefault(); seek(true); } });
addEventListener('pointerdown', e => { if (!$('find').hidden && !e.target.closest('#find, #seek')) seek(false); }); addEventListener('blur', () => { if (document.activeElement?.tagName === 'IFRAME') seek(false); });

const hot = globalThis.claude?.hot; hot?.snapshot?.(() => ({ id, year, tab, sel: sel && sel.id }));
const start = d => { $('play').innerHTML = PLAY; const h = fromHash(), st = d && d.id && MAPS[d.id] && (!h || h === d.id) ? d : spot(); choose(h || d && d.id || 'south', st);
  new ResizeObserver(() => { if (M) { M.resize(); dirty = true; } }).observe($('map'));
  if ('speechSynthesis' in globalThis) { load(); speechSynthesis.addEventListener?.('voiceschanged', load); } document.fonts?.ready.then(() => dirty = true); requestAnimationFrame(frame); };
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
