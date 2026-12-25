/* Twelve centuries: who settles where, what they call it, and what time does to the name. */
{
const I = globalThis.Isle, END = I.END = 1200;
const MODS = { mouth: ['salt', 'seal', 'gull', 'long', 'cold'], ford: ['heron', 'salmon', 'cold', 'grey', 'long', 'oak'], hill: ['goat', 'crow', 'white', 'wind', 'red', 'moon', 'smoke'], cape: ['seal', 'gull', 'wind', 'white', 'black', 'bell'], bay: ['seal', 'gull', 'salt', 'white', 'grey', 'moon', 'bell'], wood: ['oak', 'owl', 'wolf', 'bee', 'green', 'crow', 'apple'], marsh: ['heron', 'black', 'cold', 'moon', 'smoke'], field: ['bread', 'apple', 'green', 'red', 'bee', 'crow'], home: ['smoke', 'bread', 'apple', 'bell', 'red', 'oak'], stone: ['black', 'moon', 'crow', 'red', 'wind'], river: ['grey', 'black', 'cold', 'long', 'salmon', 'heron', 'white'] };
const TALE = { grey: 'a founder went grey in a single night here', black: 'a black ship was once wrecked nearby, though nobody agrees whose', white: 'the snow lies here a week longer than anywhere else', red: 'of a battle that no record mentions', green: 'a king asked for a colour and was shown this', cold: 'the first winter here killed all the hens', salt: 'a merchant spilled his salt and stayed to gather it up', long: 'the first sermon given here never properly ended', wind: 'the wind took a roof off and set it down on the right house', seal: 'a seal came ashore and was mistaken for the tax collector', gull: 'a gull stole the founding charter', heron: 'a heron stood so still that the first houses were lined up on it', goat: 'a goat found the spring, and was given a pension', bee: 'a swarm settled on the first house and nobody dared move it', owl: 'an owl answered when the founders asked if anyone lived here', oak: 'the founders all slept in one hollow oak', apple: 'one apple core is said to have started every orchard', wolf: 'the last wolf retired here', salmon: 'a salmon jumped into a christening', crow: 'the crows were here first and have never let it go', moon: 'a man tried to fish the moon out of the water, and nearly did', smoke: 'travellers smelled the bread before they saw the roofs', bread: 'a loaf was once accepted here as rent', bell: 'a bell went down with its ship and still rings before storms' };
const FALL = { mouth: 'The harbour of {n} fills with silt. The boats leave first, then the people.', bay: 'The sea takes the lower street of {n}, and the upper street moves away.', cape: 'The well at {n} turns salt. By spring the place is empty.', hill: 'The spring above {n} fails. The last family walks down with the door on their backs.', marsh: 'The water comes up at {n} and does not go down again.', field: 'The soil at {n} gives out. The ploughs are carried to the next valley.', ford: 'The river shifts in its bed and leaves {n} standing beside a dry ditch.', wood: 'The last tree near {n} is cut, and the reason for {n} goes with it.', home: 'One man buys the whole of {n}, and prefers the view without it.', stone: 'The good stone at {n} runs out, and so does everyone else.', any: 'Sickness empties {n}. Sheep are grazed between the walls.' };
const cap = s => s[0].toUpperCase() + s.slice(1);

I.makeHistory = function (seed) {
  const R = I.rng(seed * 7919 + 13), L = I.makeLand(R), at = L.at, N = I.N;
  const mixup = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lex = { A: I.makeLexicon(R, 'A'), B: I.makeLexicon(R, 'B') }, stressA = R() < .6 ? 'penult' : 'first';
  const sites = I.pickSites(R, L, 25), hills = I.pickHills(L, sites);
  const names = [], log = [], words = {};
  for (const t of ['A', 'B']) { words[t] = {}; for (const g in lex[t]) words[t][g] = { g, stages: [{ y: 0, w: lex[t][g] }] }; }
  const cur = o => o.stages[o.stages.length - 1].w, now = (t, g) => cur(words[t][g]);

  /* who lands where, and when each place is reached */
  const landing = sites.filter(s => s.river).sort((a, c) => c.river.w0 - a.river.w0)[0] || sites[0], none = new Uint8Array(N * N);
  const all = I.path; const far = s => Math.hypot(s.x - landing.x, s.y - landing.y);
  const maxD = Math.max(...sites.map(far));
  sites.forEach(s => { s.founded = s === landing ? 0 : Math.round(24 + 700 * (far(s) / maxD) ** 1.35 * (.7 + R() * .6) + Math.max(0, s.h - .2) * 260 + R() * 60); });
  sites.sort((a, c) => a.founded - c.founded);
  const arrive = 430 + Math.floor(R() * 120), WR = 850 + Math.floor(R() * 70);
  const beach = sites.filter(s => s.co < 7 && s !== landing).map(s => [far(s) + R() * 24, s]).sort((a, c) => c[0] - a[0])[0][1], reach = maxD * (.62 + R() * .16);
  const dB = p => Math.hypot(p.x - beach.x, p.y - beach.y), inB = p => dB(p) < reach && Math.hypot(p.x - landing.x, p.y - landing.y) > dB(p) * .8;
  const when = p => Math.round(arrive + 4 + dB(p) * 2.3 + R() * 25);

  let twins = 0; beach.founded = Math.min(beach.founded, arrive - 40 - Math.floor(R() * 60)); sites.sort((a, c) => a.founded - c.founded);
  /* keep one kind of place from dominating the map */
  const cnt = {}, lim = { mouth: 4, bay: 4, cape: 4, ford: 4, hill: 4 };
  for (const s of sites) { if ((cnt[s.kind] || 0) >= (lim[s.kind] || 3)) s.kind = ['home', 'field', 'stone', ...(s.wood > 0 ? ['wood'] : []), ...(s.h < .12 ? ['marsh'] : [])].sort((a, c) => (cnt[a] || 0) - (cnt[c] || 0))[0]; cnt[s.kind] = (cnt[s.kind] || 0) + 1; }
  const q = [], put = (y, o, f) => q.push({ y, o, f });
  const say = (y, type, ids, text, extra) => log.push({ y, type, ids, text, ...extra });

  function coin(o, y, t, forced) { // name a place in language t, from words as they sound that year
    o.t0 = o.tongue = t; o.coined = y; let parts = forced;
    const uses = m => names.filter(n => n.parts && n.parts.some(p => p.g === m)).length, taken = (k, m) => names.some(n => n.parts && n.t0 === t && n.parts.some(p => p.g === k) && n.parts.some(p => p.g === m));
    const mod = k => { const c = MODS[k].map(m => [m, uses(m) * 2 + R()]).sort((a, b) => a[1] - b[1]).map(a => a[0]); return c.find(m => !taken(k, m)) || I.MODS.find(m => !taken(k, m)) || c[0]; };
    if (!parts) {
      if (o.kind === 'river') parts = o === names.find(n => n.kind === 'river') && t === 'A' ? [{ g: 'river' }] : o.echo && t === 'A' ? [{ g: 'river' }] : R() < .55 ? [{ g: mod('river') }] : [{ g: 'river' }, { g: mod('river') }];
      else if (o.kind === 'mouth' && o.riv && !o.riv.echo && o.riv.stages.length && I.vowels(cur(o.riv)) < 3) parts = [{ g: 'mouth' }, { of: o.riv }];
      else if (o.kind === 'ford' && o.riv && !o.riv.echo && o.riv.stages.length && I.vowels(cur(o.riv)) < 3 && R() < .45) parts = [{ g: 'ford' }, { of: o.riv }];
      else {
        const old = names.filter(n => n.type === 'town' && n.t0 === t && n.tongue === t && n.kind === o.kind && y - n.coined > 220 && n.parts.length === 2 && n.parts.every(p => p.g) && !n.used);
        if (old.length && twins < 3 && R() < .55) { const n = old[Math.floor(R() * old.length)]; twins++; n.used = o.used = 1; parts = n.parts.map(p => ({ g: p.g })); }
        else parts = [{ g: o.kind }, { g: mod(o.kind) }];
      }
    }
    parts.forEach(p => { p.w = p.g ? now(t, p.g) : cur(p.of); p.y = y; });
    if (parts.length === 1) return finish(parts[0].w);
    const [h, m] = parts; finish(t === 'A' ? I.join(h.w, m.w, stressA) : I.join(m.w, h.w, 'first'));
    function finish(w) { o.parts = parts; o.stages.push({ y, w, type: 'coin' }); }
  }
  const gloss = I.gloss = (o, p = o.parts) => { if (!p) return ''; const g = p.length === 1 ? (p[0].g === 'river' ? 'river' : p[0].g + ' one') : p[1].of ? `${p[0].g} of the ${gloss(p[1].of)}` : `${p[1].g} ${p[0].g}`; return g.replace('mouth of the river one', 'river mouth'); };
  function makeName(o) { o.id = names.length; o.stages = []; names.push(o); return o; }
  const isle = makeName({ type: 'island', kind: 'island', x: N / 2, y: N / 2 });
  coin(isle, 0, 'A', [{ g: 'island' }, { g: ['green', 'wind', 'long', 'white', 'gull', 'seal', 'black'][Math.floor(R() * 7)] }]);

  /* rivers and hills get names when people first live beside them */
  const lead = [...L.rivers].sort((a, c) => (c === landing.river) - (a === landing.river));
  for (const r of lead) { const mid = r.pts[Math.floor(r.pts.length * .45)], o = makeName({ type: 'river', kind: 'river', x: mid[0], y: mid[1], r, mx: r.pts[0][0], my: r.pts[0][1] }); r.name = o;
    const near = sites.filter(s => r.pts.some(p => Math.hypot(p[0] - s.x, p[1] - s.y) < 6)); o.from = near.length ? Math.min(...near.map(s => s.founded)) : 260 + Math.floor(R() * 200); }
  for (const p of hills) { const o = makeName({ type: 'hill', kind: 'hill', x: p.x, y: p.y, h: p.h }); o.from = Math.max(20, Math.min(...sites.map(s => s.founded + Math.hypot(s.x - p.x, s.y - p.y) * 4))) | 0; }
  for (const s of sites) { const o = makeName({ type: 'town', kind: s.kind, x: s.x, y: s.y, site: s, founded: s.founded }); s.name = o; o.riv = (s.river || s.near || {}).name; }
  const towns = names.filter(n => n.type === 'town'), takeover = new Map();
  for (const n of names) if (n.type !== 'island' && inB(n)) takeover.set(n, when(n));

  const echo = names.filter(n => n.type === 'river' && n.r !== landing.river && takeover.has(n) && n.from < takeover.get(n))[0]; if (echo) echo.echo = 1;
  for (const n of names) if (n.type === 'river' || n.type === 'hill') { const tk = takeover.get(n); put(n.from - .5, n, y => coin(n, Math.max(0, n.from), tk && n.from >= tk ? 'B' : 'A')); }
  const LINES = { mouth: ['{n} is begun where the {r} meets the sea.'], ford: ['A ferryman gives up and shows people where to wade. {n} grows around the spot.', '{n} is founded at a crossing that only works in summer.'], bay: ['Boats are pulled up at {n} and, for the first time, left there over winter.', 'Four families settle {n}, on speaking terms.'], cape: ['{n} is settled by people who like to see who is coming.', 'Someone builds a house at {n}, out on the point, against advice.'], hill: ['{n} is founded high up, for the view or the quarrel.', 'Shepherds stop coming down from {n} in the winter.'], wood: ['A clearing is made at {n}. It gets larger every year.', 'Charcoal burners put up walls at {n}.'], marsh: ['{n} is built on stilts, then on the ruins of the stilts.', 'Reed cutters settle at {n} and deny that it is damp.'], field: ['The first plough reaches {n}.', '{n} is founded for the soil, which is excellent, and in spite of the stones.'], home: ['{n} begins as a single farm.', 'Two brothers found {n} and divide it down the middle.'], stone: ['{n} grows up around a standing stone that was already old.', 'A quarry opens at {n}.'] }, used = {}; let g = 0;
  const GEN = mixup(['Smoke is seen at {n}, and it stays.', 'A cart breaks an axle, and that becomes {n}.', '{n} is settled by the losing side of a family argument.', 'The second sons of three households start again at {n}.', 'Somebody plants a hedge at {n}. The rest follows.', 'A shortcut stops being short, and {n} is where people sleep.', '{n} is settled for one summer. Nobody remembers to leave.', 'An inn opens at {n}. A village is built so that the inn has customers.', 'Two families and a ram arrive at {n}.', '{n} is settled in the rain.']);
  sites.forEach((s, i) => { const o = s.name, tk = takeover.get(o); put(s.founded, o, y => { const t = tk && y >= tk ? 'B' : 'A'; coin(o, y, t);
    if (i === 0) return say(0, 'land', [o.id], `Seven boats come in at a river mouth. The people name the water {r}, which is only their word for "river", and the camp beside it {n}.`.replace('{r}', `{${o.riv ? o.riv.id : o.id}}`).replaceAll('{n}', `{${o.id}}`));
    const set = LINES[o.kind], k = used[o.kind] = (used[o.kind] ?? -1) + 1; let line = set[k % set.length]; if (k >= set.length) line = GEN[g++ % GEN.length]; if (line.includes('{r}') && !(o.riv && o.riv.stages.length)) line = GEN[g++ % GEN.length];
    say(y, 'found', [o.id], line.replaceAll('{n}', `{${o.id}}`).replace('{r}', o.riv ? `{${o.riv.id}}` : '')); }); });

  /* newcomers */
  put(arrive, null, y => say(y, 'land', [beach.name.id], `New boats, and a new language. The newcomers land near ${beach.founded < y ? `{${beach.name.id}}` : 'the far shore'} and ask what everything is called.`));
  let told = 0;
  for (const [o, y0] of takeover) if ((o.founded ?? o.from) < y0) put(y0, o, y => {
    const w = cur(o), feature = o.type !== 'town', r = o.echo ? 0 : R(), headG = o.type === 'river' ? 'river' : o.kind; o.tongue = 'B'; o.taken = y;
    if (!feature && r < .14) { const old = o.parts; o.oldParts = old; const c = MODS[o.kind]; const m = c[Math.floor(R() * c.length)]; const parts = [{ g: o.kind }, { g: m }]; parts.forEach(p => { p.w = now('B', p.g); p.y = y; }); o.parts = parts; o.t0 = 'B'; o.renamed = y;
      o.stages.push({ y, w: I.join(parts[1].w, parts[0].w, 'first'), type: 'rename' }); say(y, 'take', [o.id], `The newcomers drop the old name of <${o.id}> and call it {${o.id}}.`); return; }
    const a = I.adopt(w); o.stages.push({ y, w: a, type: 'adopt' });
    if (o.echo || r < (feature ? .74 : .4) && I.vowels(a) < 3) { const y2 = y + 12 + Math.floor(R() * 30); put(y2, o, () => { const hw = now('B', headG); o.again = { g: headG, y: y2, w: hw, before: cur(o) }; o.stages.push({ y: y2, w: I.join(cur(o), hw, 'first'), type: 'again' });
        const dup = o.parts.some(p => p.g === headG); o.again.dup = dup; if (dup) say(y2, 'again', [o.id], `Not knowing that <${o.id}> already says "${headG}", the newcomers add their own word for ${headG}. {${o.id}} now says it twice.`); }); }
    else if (told++ < 3 && !feature) say(y, 'take', [o.id], `The newcomers reach <${o.id}>. They keep the name and say it their own way: {${o.id}}.`);
  });

  /* sound changes */
  const plan = [...I.schedule(R, 'A', 70, 1185, 11), ...I.schedule(R, 'B', arrive + 90, 1190, 7)], rules = [];
  const done = { A: new Set(), B: new Set() }, reach_ = (id, t) => names.filter(n => n.stages.length && n.tongue === t && !I.same(cur(n), I.apply(id, cur(n)))).length;
  for (const p of plan) put(p.y, null, y => { const hit = [], lexhit = [], pool = names.filter(n => n.stages.length && n.tongue === p.tongue).length;
    if (reach_(p.id, p.tongue) < Math.min(3, pool * .3)) { // a change that would touch nothing: let another happen instead
      const ok = Object.keys(I.RULES).filter(k => { const r = I.RULES[k], d = done[p.tongue]; return !d.has(k) && !plan.some(o => o.tongue === p.tongue && o.id === k && o.y >= y) && (r.tongues || p.tongue) === p.tongue && (!r.needs || d.has(r.needs)) && !(r.not && d.has(r.not)) && k !== 'shift' && !(k === 'breakv' && d.has('chain')) && !(k === 'soften' && d.has('shift')); }).map(k => [k, reach_(k, p.tongue)]).sort((a, c) => c[1] - a[1]);
      if (ok.length && ok[0][1] >= 2) p.id = ok[0][0]; }
    done[p.tongue].add(p.id);
    for (const n of names) if (n.stages.length && n.tongue === p.tongue) { const w = cur(n), v = I.apply(p.id, w); if (!I.same(w, v)) { n.stages.push({ y, w: v, type: 'sound', rule: p.id }); hit.push({ id: n.id, from: w, to: v }); } }
    for (const g in words[p.tongue]) { const o = words[p.tongue][g], w = cur(o), v = I.apply(p.id, w); if (!I.same(w, v)) { o.stages.push({ y, w: v, rule: p.id }); lexhit.push({ g, from: w, to: v }); } }
    if (hit.length + lexhit.length) { const r = { ...p, k: rules.length, hit, lexhit }; rules.push(r); say(y, 'sound', hit.map(h => h.id), I.RULES[p.id].name + (p.tongue === 'B' ? ' among the newcomers' : ' among the first people') + '. ', { rule: r.k }); } });

  /* people */
  const shock = 640 + Math.floor(R() * 160); let epi = false;
  put(shock, null, y => { epi = true; say(y, 'loss', [], 'The coughing winter. Four in ten do not see spring.'); });
  const doom = mixup(towns.filter(o => o.site !== landing && o.site !== beach && o.founded < 620)).slice(0, 3 + Math.floor(R() * 2));
  doom.forEach((o, i) => { o.dead = i === 0 ? shock + 2 : shock + 60 + Math.floor(R() * 380); put(o.dead, o, y => say(y, 'loss', [o.id], (i === 0 ? FALL.any : FALL[o.kind] || FALL.any).replaceAll('{n}', `{${o.id}}`))); });
  for (const o of towns) o.K = Math.round((o.site === landing ? 7200 : o.site === beach ? 4300 : 90 + 1500 * R() ** 2.2 + (o.site.co < 5 ? 420 * R() : 0) + (o.riv ? 360 * R() : 0)) * (o.site.h > .3 ? .45 : 1));
  const pop = I.pop = (o, y) => { if (y < o.founded || o.dead && y >= o.dead) return 0; const g = o.K * (.35 + .65 * Math.min(1, y / END)) / (1 + 14 * Math.exp(-(y - o.founded) / 62)); const d = y >= shock ? 1 - .42 * Math.exp(-(y - shock) / 75) : 1; return Math.max(9, Math.round(g * d)); };

  /* roads */
  const mark = new Uint8Array(N * N), roads = [];
  sites.forEach((s, i) => { if (!i) { mark[at(s.x, s.y)] = 1; return; } const goals = new Set(sites.slice(0, i).map(t => at(t.x, t.y))); for (let j = 0; j < mark.length; j++) if (mark[j]) goals.add(j); goals.delete(at(s.x, s.y)); const p = I.path(L, s, goals, mark); if (!p) return; p.cells.forEach(c => mark[c] = 1); const pts = p.cells.map(c => [c % N + .5, (c / N | 0) + .5]); roads.push({ y: s.founded + 25, pts: I.smooth(pts, 2), dead: s.name.dead }); });

  /* small matters that somebody thought worth writing down */
  const live = y => towns.filter(o => o.founded < y - 60 && !(o.dead && o.dead < y + 5)), any = y => { const l = live(y); return l[Math.floor(R() * l.length)] || landing.name; };
  const ODD = mixup(['A comet. {n} blames the neighbours.', 'The people of {n} put a pig on trial. The pig is let off.', 'A whale comes ashore near {n} and feeds it for the winter.', '{n} and {m} go to law over a ditch. The case lasts sixty years, and the ditch is filled in by weather.', 'A travelling mapmaker is paid by {n} to draw it larger.', 'The clock at {n} is found to be wrong. {n} votes to keep it.', 'Snow in June. {n} holds the midsummer dance anyway.', 'A poet from {n} rhymes the town with something rude. It is still sung.', 'The bridge near {n} falls down for the third time and is rebuilt in the same place.', '{n} bans singing after dark. Attendance at singing doubles.', 'An unknown ship anchors off the coast for nine days, then leaves. {n} talks of nothing else for a generation.', 'Bees are stolen from {n} and returned with an apology.']);
  for (let i = 0; i < 8; i++) put(200 + i * 122 + Math.floor(R() * 90), null, y => { const a = any(y); let c = any(y); if (c === a) c = live(y).find(o => o !== a) || landing.name; say(y, 'odd', [a.id], ODD[i].replaceAll('{n}', `{${a.id}}`).replaceAll('{m}', `{${c.id}}`)); });

  /* works and rulers */
  const top = [...towns].filter(o => !o.dead).sort((a, c) => c.K - a.K), capeT = towns.find(o => (o.kind === 'cape' || o.kind === 'bay') && !o.dead && o !== top[0]);
  put(arrive + 175 + Math.floor(R() * 40), null, y => say(y, 'peace', [landing.name.id, beach.name.id], `After a long bad temper, {${landing.name.id}} and {${beach.name.id}} agree on a border, a market day and nothing else.`));
  const lightY = 960 + Math.floor(R() * 80); if (capeT) { capeT.light = Math.max(lightY, capeT.founded + 60); put(capeT.light, capeT, y => say(y, 'work', [capeT.id], `A light is kept at {${capeT.id}}. The first keeper stays forty-one years and is described as talkative.`)); }
  put(WR, null, y => say(y, 'write', [isle.id], `The first survey. Two clerks walk {${isle.id}} and write down every name as they hear it. From now on the spelling stands still. The speaking does not.`));
  put(1200, null, y => say(y, 'work', [isle.id], 'The map in front of you is printed.'));

  q.sort((a, c) => a.y - c.y); // events may schedule later events
  while (q.length) { const e = q.shift(); if (e.y > END) continue; const n = q.length; e.f(e.y); if (q.length > n) q.sort((a, c) => a.y - c.y); }

  /* reading a name at any year */
  const stageAt = I.stageAt = (o, y) => { let s = null; for (const t of o.stages) if (t.y <= y) s = t; return s; };
  const frozen = o => { let s = o.stages[0]; for (const t of o.stages) if (t.y <= WR || t.type !== 'sound') s = t; return s; };
  const written = (o, y) => { const s = stageAt(o, y); return !s ? '' : I.Spell(y >= WR && y >= frozen(o).y ? frozen(o).w : s.w); };

  /* what locals believe, twins, and how plain each name still is */
  for (const o of names) {
    const t = o.tongue, w = cur(o), true_ = o.parts.flatMap(p => p.of ? p.of.parts.map(k => k.g) : [p.g]); let bare = null;
    if (o.t0 === t && !o.again && o.parts.length === 2 && o.parts.every(p => p.g)) bare = t === 'A' ? I.join(now(t, o.parts[0].g), now(t, o.parts[1].g), stressA) : I.join(now(t, o.parts[1].g), now(t, o.parts[0].g), 'first');
    o.fresh = bare; o.plain = !!bare && I.dist(bare, w) <= .5 && END - o.coined < 1190 || o.parts.length === 1 && o.t0 === t && I.dist(now(t, o.parts[0].g || 'river'), w) < .3 && !o.again;
    if (o.plain || o.type === 'island') continue;
    let best = null; for (const m of I.MODS) for (const h of o.type === 'river' ? ['river'] : o.type === 'hill' ? ['hill', 'stone'] : ['ford', 'hill', 'bay', 'wood', 'marsh', 'field', 'home', 'stone', 'mouth']) { if (true_.includes(m)) continue; const a = now(t, m), c = now(t, h), j = t === 'A' ? I.join(c, a, stressA) : I.join(a, c, 'first'), d = I.dist(j, w) / Math.max(j.length, w.length); if (!best || d < best.d) best = { d, m, h, w: j }; }
    if (best.d < .43) o.tale = { ...best, text: TALE[best.m] };
  }
  const key = o => o.t0 + o.parts.map(p => p.g || '@' + p.of.id).join('+');
  for (const o of towns) o.twin = names.find(n => n !== o && n.type === 'town' && !n.renamed && !o.renamed && key(n) === key(o) && Math.abs(n.coined - o.coined) > 60);
  log.sort((a, c) => a.y - c.y);
  const H = { seed, L, names, towns, sites, roads, rules, log, words, arrive, WR, shock, landing: landing.name, beach: beach.name, isle, stressA, written, stageAt, frozen, pop, gloss, inB, now, stressed: stressA };
  H.text = (e, y = e.y) => e.text.replace(/\{(\d+)\}/g, (_, i) => written(names[i], y)).replace(/<(\d+)>/g, (_, i) => { const o = names[i], k = o.stages.findIndex(s => s.y >= y && s.type !== 'sound'); return I.Spell(o.stages[Math.max(0, k - 1)].w); });
  return H;
};
}
