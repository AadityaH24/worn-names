/* Year, selection, panels and controls. */
{
const I = globalThis.Isle, $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const DEFAULT = 45, KIND = { river: 'River', hill: 'Hill', island: 'The whole island', town: 'Settlement' }, WHO = { A: 'the first people', B: 'the newcomers' };
let H, M, seed, year = 1200, sel, tab = 'name', hits = null, rule = null, playing = false, intro = true, dirty = true, voiceAt = -1, voiceOn = false, clock = 0;
const w = (word, c = '') => `<span class="w ${c}">${esc(I.Spell(word))}</span>`, lw = word => esc(I.spell(word));
const tongueAt = (o, y) => o.taken && y >= o.taken || o.t0 === 'B' && !o.renamed ? 'B' : 'A';
const PLAY = '<svg viewBox="0 0 20 20"><path d="M4 1l14 9-14 9z"/></svg>', STOP = '<svg viewBox="0 0 20 20"><path d="M3 2h5v16H3zM12 2h5v16h-5z"/></svg>';

/* ---------- panels ---------- */
function nameCard() {
  const o = sel, now = I.stageAt(o, year), end = o.stages[o.stages.length - 1], T = now ? tongueAt(o, year) : o.t0, before = o.renamed && year < o.renamed, t0 = before ? 'A' : o.t0, pop = o.type === 'town' ? H.pop(o, year) : 0, h = intro ? ['<p class="intro">On this island, place names wear down the way coastlines do. Tap any name to see what it used to be, or press play to watch all 1,200 years.</p>'] : [];
  if (!now) return h.join('') + `<h2>Not here yet</h2><p class="meta">In ${year} this place has no name. It gets one in ${o.coined}.</p><div class="said"><button class="btn" data-year="${o.coined}">Go to ${o.coined}</button></div>`;
  { const wr = H.written(o, year), sp = I.Spell(now.w), life = o.type === 'town' ? o.dead && year >= o.dead ? `, abandoned in ${o.dead}` : `, about ${(pop > 100 ? Math.round(pop / 10) * 10 : pop).toLocaleString('en')} people` : '';
    h.push(`<h2 class="${T}">${esc(wr)}</h2><p class="meta">${KIND[o.type]}${life}. Named in ${o.coined}, now said by ${WHO[T]}.</p>`);
    h.push(`<div class="said"><span class="w">/${esc(I.ipa(now.w))}/</span><button class="btn" data-hear="now">Hear it</button>${o.stages.length > 1 ? `<button class="btn" data-hear="all">Hear it wear down</button>` : ''}</div>`);
    if (year >= H.WR && wr !== sp) h.push(`<p class="meta">Spelled ${esc(wr)} since the survey of ${Math.max(H.WR, H.frozen(o).y)}, but said more like “${esc(sp)}”.</p>`); }
  const P = before ? o.oldParts : o.parts, bit = p => `<div><span class="w ${t0}">${lw(p.w)}</span><small>${p.of ? `the ${esc(H.gloss(p.of) === 'river' ? 'river' : H.gloss(p.of))}` : p.g === 'mouth' ? 'river mouth' : p.g === 'cape' ? 'headland' : esc(p.g)}</small></div>`;
  const order = t0 === 'A' ? P : [...P].reverse(), ag = o.again && o.again.y <= year && o.again;
  h.push(`<div class="parts">${order.map(bit).join('')}${ag ? `<div><span class="w B">${lw(ag.w)}</span><small>${ag.g === 'mouth' ? 'river mouth' : ag.g === 'cape' ? 'headland' : ag.g}, in the newer language</small></div>` : ''}</div>`);
  const g = H.gloss(o, P); let says = P.length === 1 && P[0].g === 'river' ? 'Its name is just the word for “river”.' : `It means “${g}”.`; if (ag) says = ag.dup ? `So the full name says “${g} ${ag.g}”.` : `So the full name says “${g} ${ag.g}”, half in one language and half in the other.`; h.push(`<p class="says">${says}</p>`);
  if (ag && ag.dup) h.push(`<p class="note pink">The newcomers kept the old name without knowing what it meant, then added their own word for ${ag.g}. Real maps do this too: the River Avon is “river river”.</p>`);
  if (o.oldParts && !before) h.push(`<p class="note pink">Before ${o.renamed} it was ${w(o.stages.filter(s => s.y < o.renamed).pop().w)}, “${esc(H.gloss(o, o.oldParts))}”. The newcomers dropped that and started again.</p>`);
  if (o.twin && year >= o.twin.coined) h.push(`<p class="note">The same two words, joined in a different century, also made <button data-go="${o.twin.id}">${esc(H.written(o.twin, year))}</button>. This one dates from ${o.coined}, that one from ${o.twin.coined}.</p>`);
  else if (year === 1200 && o.fresh && !o.plain) h.push(`<p class="note">Join the same words for the first time in 1200 and you would get ${w(o.fresh)}. That gap is the wear.</p>`);
  if (year === 1200 && o.tale) h.push(`<p class="note sun">Ask locally and you will be told it means “${o.tale.m} ${o.tale.h}”, which would be ${w(o.tale.w)} today, because ${esc(o.tale.text)}. This is not true.</p>`);
  else if (year === 1200 && !o.plain && o.type !== 'island') h.push(`<p class="note sun">Nobody who lives here can say what it means any more, and nobody has thought of a good story.</p>`);
  h.push(`<h3>${o.stages.length === 1 ? 'It has never changed' : `${o.stages.length - 1} changes in ${1200 - o.coined} years`}</h3><ol class="st">`);
  o.stages.forEach((s, i) => { const T = s.type === 'coin' ? (o.renamed ? 'A' : o.t0) : tongueAt(o, s.y), why = s.type === 'coin' ? `Named by ${WHO[T]}.` : s.type === 'adopt' ? 'The newcomers take it over and fit it to their own sounds.' : s.type === 'again' ? `They add ${lw(o.again.w)}, their word for ${o.again.g}.` : s.type === 'rename' ? 'The newcomers rename it.' : `<button class="link" data-rule="${H.rules.findIndex(r => r.id === s.rule && r.y === s.y)}">${I.RULES[s.rule].name}</button>`;
    h.push(`<li class="${T} ${s.y > year ? 'later' : ''} ${voiceOn ? voiceAt === i ? 'now' : '' : s === now ? 'now' : ''}"><span class="y">${Math.round(s.y)}</span><i></i><div>${w(s.w, T)}<p>${why}</p></div></li>`); });
  h.push(`</ol><h3>Every place in ${year}</h3><ul class="all">${H.names.filter(n => I.stageAt(n, year)).map(n => [H.written(n, year), n]).sort((a, b) => a[0].localeCompare(b[0])).map(([t, n]) => `<li><button class="w ${tongueAt(n, year)}" data-go="${n.id}">${esc(t)}</button></li>`).join('')}</ul>`);
  return h.join('');
}
const gist = e => esc(H.text(e)) + (e.rule !== undefined ? (([p]) => p ? `${esc(I.Spell(p.from))} is now ${esc(I.Spell(p.to))}.` : '')([...H.rules[e.rule].hit].sort((a, b) => b.from.length - a.from.length)) : '');
const live = () => `<div class="live">${H.log.filter(e => e.y <= year).slice(-7).reverse().map(e => `<p><b>${Math.round(e.y)}</b>${gist(e)}</p>`).join('')}</div>`;
const chronicle = () => playing ? live() : H.log.map((e, i) => `<button class="row ${e.y > year ? 'later' : ''}" data-ev="${i}"><span>${Math.round(e.y)}</span><span>${e.type === 'sound' ? `<b>${esc(H.text(e))}</b>` + soundLine(H.rules[e.rule]) : esc(H.text(e))}</span></button>`).join('');
const pairs = (r, n) => { const a = [...r.hit].sort((p, q) => q.from.length - p.from.length).slice(0, n); return a.map(h => `${w(h.from, r.tongue)} → ${w(h.to, r.tongue)}`); };
const soundLine = r => r.hit.length ? pairs(r, 1).join('') + '.' : I.RULES[r.id].what;
const sounds = () => `<p class="lead">Nobody decided any of these. In each language a sound shifts, and it shifts in every word at once, so ${H.names.length} place names change without a single one being changed on purpose. All of these happened in real languages too.</p>` + H.rules.map((r, i) => { const d = I.RULES[r.id]; return `<div class="rule" id="r${i}"><h3 class="${r.tongue}">${d.name}</h3><p class="meta">${Math.round(r.y)}, among ${WHO[r.tongue]}</p><p>${d.what} Compare ${d.real}.</p>${r.hit.length ? `<p class="ex">${pairs(r, 3).join('<br>')}</p><button class="btn ${rule === i ? 'on' : ''}" data-show="${i}">Show ${r.hit.length === 1 ? 'the name' : `all ${r.hit.length} names`} on the map</button>` : '<p class="meta">It only touched everyday words, not place names.</p>'}</div>`; }).join('');
const words = () => `<p class="lead">Every name on the map is built from these words. The names were fixed when they were coined; the words went on changing by the same rules.</p><table><thead><tr><th>Meaning</th><th class="A">First people, year 0</th><th class="A">In 1200</th><th class="B">Newcomers, in 1200</th></tr></thead><tbody>${[...I.HEADS, ...I.MODS].map(g => { const a = H.words.A[g].stages, b = H.words.B[g].stages; return `<tr><td>${g === 'mouth' ? 'river mouth' : g === 'cape' ? 'headland' : g}</td><td class="w A">${lw(a[0].w)}</td><td class="w A">${lw(a[a.length - 1].w)}</td><td class="w B">${lw(b[b.length - 1].w)}</td></tr>`; }).join('')}</tbody></table>`;
function panel(top) { const b = $('body'), y = b.scrollTop; a = document.activeElement, key = b.contains(a) && Object.entries(a.dataset)[0]; b.innerHTML = { name: nameCard, log: chronicle, sound: sounds, words }[tab](); b.scrollTop = top ? 0 : y; if (key) b.querySelector(`[data-${key[0]}="${key[1]}"]`)?.focus({ preventScroll: true }); document.querySelectorAll('nav [data-t]').forEach(n => n.setAttribute('aria-selected', n.dataset.t === tab)); }
const setTab = t => { tab = t; intro = false; if (t !== 'sound') { hits = rule = null; } dirty = true; panel(true); if (t === 'log') { const r = [...document.querySelectorAll('.row:not(.later)')].pop(); if (r && year < 1200) $('body').scrollTop = r.offsetTop - $('body').offsetTop - 60; } };

/* ---------- year ---------- */
function setYear(y, light) { year = Math.max(0, Math.min(1200, Math.round(y))); $('scrub').value = year; $('scrub').style.setProperty('--p', year / 12 + '%'); $('year').textContent = year; dirty = true;
  if (tab === 'name' && !light) panel(); }
function select(o, move) { sel = o; intro = false; I.hush(); hits = rule = null; tab = 'name'; dirty = true; if (move) M.look(o); panel(true); }
function play(on) { playing = on; $('play').innerHTML = on ? STOP : PLAY; $('play').setAttribute('aria-label', on ? 'Pause' : 'Play the history'); if (on) { intro = false; $('app').classList.remove('tall'); if (year >= 1200) setYear(0, true); hits = rule = null; if (tab !== 'name' || year < 1) tab = 'log'; panel(true); clock = performance.now(); } else { setTab(tab); } }
let seen = 0, lastDraw = 0, acc = 0, lastPanel = 0;
function frame(n) { if (H) { if (playing) { acc += Math.min(100, n - clock) * .022; clock = n; if (acc >= 1) { const s = Math.floor(acc); acc -= s; setYear(year + s, true); if (tab === 'log' || tab === 'name' && n - lastPanel > 700) { lastPanel = n; const c = H.log.filter(e => e.y <= year).length; if (tab === 'name' || c !== seen) { seen = c; panel(tab === 'log'); } } if (year >= 1200) play(false); } }
  if (dirty && n - lastDraw > 30) { lastDraw = n; dirty = false; M.draw(year, sel, hits, playing); } } requestAnimationFrame(frame); }

/* ---------- a new island ---------- */
function build(s, st) {
  play_off(); $('load').hidden = false; $('load').textContent = `Raising island ${s}…`;
  setTimeout(() => { seed = s; H = I.makeHistory(s); M = I.makeMap($('cv'), H); M.resize(); $('zoom').className = M.corner(); $('load').hidden = true;
    sel = st && H.names[st.sel] || H.names.find(n => n.again && n.again.dup && n.parts.length === 1) || H.names.find(n => n.again && n.again.dup) || H.landing; tab = st && st.tab || 'name'; hits = rule = null;
    $('marks').innerHTML = H.rules.map(r => `<i class="${r.tongue}" style="left:${r.y / 12}%"></i>`).join('') + `<span style="left:${H.arrive / 12}%">newcomers</span><span style="left:${H.WR / 12}%">survey</span>`;
    setYear(st && st.year || 1200); panel(true); }, 30); }
const play_off = () => { playing = false; I.hush(); $('play').innerHTML = PLAY; };
const fromHash = () => { const m = /^#island-(\d{1,6})$/.exec(location.hash); return m && +m[1]; };

/* ---------- controls ---------- */
$('body').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.year) return setYear(+d.year);
  if (d.go) return select(H.names[+d.go], true);
  if (d.hear) { const o = sel, all = d.hear === 'all'; if (voiceOn) return I.hush(); const list = all ? o.stages.map(s => s.w) : [I.stageAt(o, year).w]; voiceOn = true;
    try { I.play(list, (i, end) => { voiceOn = !end; voiceAt = all ? i : -2; if (sel !== o || tab !== 'name') return; panel(); const li = document.querySelector('.st .now'); if (all && !end && li) li.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); } catch (x) { voiceOn = false; b.textContent = 'No sound in this browser'; } return; }
  if (d.rule) { setTab('sound'); const r = $('r' + d.rule); if (r) $('body').scrollTop = r.offsetTop - $('body').offsetTop - 8; return; }
  if (d.show) { rule = +d.show; hits = H.rules[rule].hit; play_off(); setYear(Math.ceil(H.rules[rule].y)); $('app').classList.remove('tall'); panel(); return; }
  if (d.ev) { const v = H.log[+d.ev]; play_off(); setYear(Math.ceil(v.y)); hits = v.rule !== undefined ? H.rules[v.rule].hit : v.ids.map(id => ({ id })); if (v.ids.length === 1 && H.names[v.ids[0]].type !== 'island') { sel = H.names[v.ids[0]]; M.look(sel); } panel(); $('body').querySelector(`[data-ev="${d.ev}"]`).classList.add('sel'); } });
document.querySelector('nav').addEventListener('click', e => { const t = e.target.dataset.t; if (t) setTab(t); });
$('grow').onclick = () => { const on = $('app').classList.toggle('tall'); $('grow').setAttribute('aria-label', on ? 'Make this panel shorter' : 'Make this panel taller'); };
$('scrub').oninput = e => { if (playing) play(false); hits = rule = null; setYear(+e.target.value); };
$('play').onclick = () => play(!playing);
$('again').onclick = () => { const s = 1 + Math.floor(Math.random() * 99999); history.replaceState(null, '', '#island-' + s); build(s); };
addEventListener('hashchange', () => { const s = fromHash() || DEFAULT; if (s !== seed) build(s); });
$('zin').onclick = () => { M.zoom(1.5); dirty = true; }; $('zout').onclick = () => { M.zoom(1 / 1.5); dirty = true; };
const cv = $('cv'), pts = new Map(); let moved = 0, gap = 0;
const loc = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, loc(e)); if (pts.size === 1) moved = 0; gap = 0; });
cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId) || !M) return; const p = pts.get(e.pointerId), q = loc(e), n = pts.size; moved += Math.hypot(q[0] - p[0], q[1] - p[1]); pts.set(e.pointerId, q); if (moved < 6) return;
  M.pan((q[0] - p[0]) / n, (q[1] - p[1]) / n); if (n === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) M.zoom(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = d; } dirty = true; });
const up = e => { if (pts.delete(e.pointerId) && e.type === 'pointerup' && moved < 6 && M) { const o = M.pick(...loc(e)); if (o) select(o); } gap = 0; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); if (!M) return; M.zoom(Math.exp(-e.deltaY * .0016), ...loc(e)); dirty = true; }, { passive: false });
cv.addEventListener('keydown', e => { const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (k) { M.pan(...k); dirty = true; e.preventDefault(); } if (e.key === '+' || e.key === '=') $('zin').click(); if (e.key === '-') $('zout').click(); });
const ro = new ResizeObserver(() => { if (M) { M.resize(); dirty = true; } }); ro.observe($('map'));
if (document.fonts) document.fonts.ready.then(() => dirty = true);

const hot = globalThis.claude?.hot; hot?.snapshot?.(() => ({ seed, year, tab, sel: sel && sel.id }));
const start = d => { const h = fromHash(); build(h || d && d.seed || DEFAULT, d && d.seed === (h || d.seed) ? d : null); requestAnimationFrame(frame); };
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
