/* Run with: node pages.js. Writes one plain page per place, the list of places and sitemap.xml, from the same data as the maps.
   Run it again whenever anything in maps/ changes. Change SITE if the address changes (and the addresses in index.html). */
const fs = require('fs'), path = require('path'), SITE = 'https://aadityah24.github.io/worn-names/';
for (const f of ['sources', 'south', 'north', 'north-east', 'west', 'east']) require('./maps/' + f + '.js');
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), yr = y => y < 0 ? `${-y} BCE` : y < 1000 ? `${y} CE` : String(y);
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const LANG = { ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', hi: 'Hindi', pa: 'Punjabi', as: 'Assamese', bn: 'Bengali', mni: 'Meitei', mr: 'Marathi', gu: 'Gujarati', kok: 'Konkani', or: 'Odia' }, HOW = { own: 'Local name', abroad: 'Written by outsiders', rename: 'Renamed', official: 'Official name' };
const link = key => { const [b, e] = key.split(':'), S = SOURCES[b]; return b === 'pl' && e ? { u: 'https://pleiades.stoa.org/places/' + e, t: 'Pleiades, place ' + e, by: '' } : { u: S.u, t: b === 'hj' && e ? `Hobson-Jobson, “${e.replace(/_/g, ' ')}”` : S.t, by: `${S.a}, ${S.y}` }; };
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1], KIND = { river: 'river', hill: 'mountain range', lake: 'lake', land: 'state', town: 'place' };
const json = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const page = (file, title, desc, body, ld, keys) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="keywords" content="${esc(keys.join(', '))}">
<link rel="canonical" href="${SITE}places/${file}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Worn names"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}places/${file}"><meta property="og:image" content="${SITE}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b5a68"><link rel="icon" href="../icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../icon-192.png"><link rel="stylesheet" href="page.css">
${ld.map(json).join('\n')}
</head><body><header><a href="../">Worn names</a><a href="./">All places</a></header><main>
${body}
</main><footer><p>From <a href="../">Worn names</a>, an atlas of Indian place names through time. Text drawn from Wikipedia is used under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Dates are when a form was recorded, not when it was first spoken.</p></footer></body></html>
`;
const crumbs = (...a) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: a.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
fs.mkdirSync('places', { recursive: true }); for (const f of fs.readdirSync('places')) if (f.endsWith('.html')) fs.unlinkSync(path.join('places', f));
const urls = [SITE, SITE + 'places/'], seen = new Set(), lists = [];
for (const id in MAPS) { const M = MAPS[id], rows = [];
  for (const p of M.places) { if (p.twin) continue; const s = slug(p.n), file = s + '.html', what = KIND[p.t || 'town']; if (!s || seen.has(s)) throw Error('two pages called ' + s); seen.add(s); urls.push(SITE + 'places/' + file);
    const old = [...new Set(p.f.map(f => f[1]))].filter(n => n !== p.n), recent = [...old].reverse();
    const title = old.length ? `Old names of ${p.n}: ${recent.slice(0, 2).join(', ')}` : `${p.n}: meaning and history of the name`;
    const lead = old.length ? `${p.n}, a ${what} in ${M.title}, has also been recorded as ${and(old)}.` : `${p.n} is a ${what} in ${M.title}. This atlas records no other name for it.`;
    let desc = `${lead} See when each name was used, what it means, and the sources.`; if (desc.length > 158) desc = `${p.n} was also called ${and(recent.slice(0, 3))}. When each name was used, what it means, and the sources.`;
    const list = [], c = k => k ? `<sup>${k.split(' ').map(q => { let i = list.indexOf(q); if (i < 0) i = list.push(q) - 1; return `<a href="#s${i + 1}">${i + 1}</a>`; }).join(' ')}</sup>` : '', app = (y, t) => `<a href="../#${id}/${encodeURIComponent(p.n)}${y === null ? '' : '/' + y}">${t}</a>`;
    const near = M.places.filter(q => q !== p).map(q => [Math.hypot((q.at[0] - p.at[0]) * .9, q.at[1] - p.at[1]), q]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(q => q[1]);
    const events = M.events.filter(e => e[2].includes(p.n));
    const body = `<h1>${esc(p.n)}</h1>${p.na ? `<p class="na"><span lang="${p.na[0]}">${p.na[1]}</span> <small>in ${LANG[p.na[0]]}</small></p>` : ''}
<p class="lead">${esc(lead)}</p>
<p class="go">${app(null, `See ${esc(p.n)} on the map`)}</p>
<h2>What the name means</h2><p>${esc(p.means)}${c(p.mc)}</p>${[p.lore, p.more].filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}
${p.tale ? `<h2>The story people tell</h2><p>${esc(p.tale[0])}</p><p><b>What the record says.</b> ${esc(p.tale[1])}${c(p.tale[2])}</p>` : ''}
<h2>${old.length ? `Names of ${esc(p.n)} through time` : 'On the record'}</h2><ol class="t">
${p.f.map(f => `<li><span>${/^(today|modern)/i.test(f[4]) ? 'Today' : (f[4] ? 'About ' : '') + yr(f[0])}</span><div><b>${app(f[0], esc(f[1]))}</b> <small>${HOW[f[2]]}${f[4] && !/^today$/i.test(f[4]) ? ', ' + esc(f[4]) : ''}</small><p>${esc(f[3])}${c(f[5])}</p></div></li>`).join('\n')}
</ol>
${events.length ? `<h2>In the chronicle</h2><ul>${events.map(e => `<li><b>${yr(e[0])}.</b> ${esc(e[1])}${e[3] ? ` (${esc(e[3])})` : ''}${c(e[4])}</li>`).join('')}</ul>` : ''}
<h2>Sources</h2><ol class="s">${list.map((k, i) => { const l = link(k); return `<li id="s${i + 1}"><a href="${esc(l.u)}">${esc(l.t)}</a>${l.by ? '. ' + esc(l.by) : ''}</li>`; }).join('')}</ol>
<h2>Nearby on this map</h2><p class="near">${near.map(q => `<a href="${slug(q.n)}.html">${esc(q.n)}</a>`).join('')}</p>`;
    fs.writeFileSync('places/' + file, page(file, title, desc, body, [{ '@context': 'https://schema.org', '@type': 'Place', name: p.n, alternateName: [...old, ...(p.na ? [p.na[1]] : [])], description: lead, url: SITE + 'places/' + file, geo: { '@type': 'GeoCoordinates', latitude: p.at[1], longitude: p.at[0] } }, crumbs(['Worn names', SITE], ['All places', SITE + 'places/'], [p.n, SITE + 'places/' + file])], [p.n, ...recent, ...(p.na ? [p.na[1]] : []), ...(old.length ? [`old name of ${p.n}`, `${p.n} former name`] : []), `${p.n} name meaning`, `${p.n} name history`, M.title]));
    rows.push([p.n, `<li><a href="${file}">${esc(p.n)}</a>${old.length ? ` <small>${esc(recent.join(', '))}</small>` : ''}</li>`]); }
  lists.push(`<h2 id="${id}">${esc(M.title)}</h2><ul class="all">${rows.sort((a, b) => a[0].localeCompare(b[0], 'en')).map(r => r[1]).join('\n')}</ul>`); }
fs.writeFileSync('places/index.html', page('', 'Old and new names of Indian cities, rivers and states', `${seen.size} Indian cities, states, rivers and ranges with their earlier names, from Madras and Benares to Gauhati. Dates, meanings and sources for each.`, `<h1>Old and new names of Indian places</h1><p class="lead">${seen.size} cities, states, rivers and ranges, each with its earlier names in grey. Every page gives dates, meaning and sources.</p>${lists.join('\n')}`, [crumbs(['Worn names', SITE], ['All places', SITE + 'places/'])], ['old names of Indian cities', 'renamed cities in India', 'Indian place names', 'former names of Indian cities', 'Madras', 'Benares', 'Calicut', 'Gauhati', 'South India', 'North India', 'North East India', 'West India', 'East India']));
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(seen.size, 'place pages,', urls.length, 'addresses in the sitemap');
