/* Every source cited anywhere in the app. Keys are used in the map data; "key:Entry" points at one entry. */
{
const G = n => 'https://www.gutenberg.org/ebooks/' + n, W = (p, t) => ({ t: t || p.replace(/_/g, ' '), a: 'Wikipedia', y: 'read December 2026', u: 'https://en.wikipedia.org/wiki/' + p, k: 'Encyclopedia pages' });
globalThis.SOURCES = {
 hj: { t: 'Hobson-Jobson: A Glossary of Colloquial Anglo-Indian Words and Phrases', a: 'Henry Yule and A. C. Burnell, ed. William Crooke', y: '1903 edition', u: G(58529), k: 'Older books, out of copyright', n: 'Dated quotations of place names from Greek, Arab, Portuguese, French and English writers. Its etymologies are more than a century old.' },
 per: { t: 'The Commerce and Navigation of the Erythraean Sea', a: 'translated by J. W. McCrindle', y: '1879', u: G(55054), k: 'Older books, out of copyright', n: 'The Periplus, a Greek sailing guide of the 1st century.' },
 fah: { t: 'A Record of Buddhistic Kingdoms', a: 'Fa-Hien, translated by James Legge', y: 'about 400, translated 1886', u: G(64535), k: 'Older books, out of copyright', n: 'A Chinese monk’s journey through northern India.' },
 polo: { t: 'The Travels of Marco Polo, volume 2', a: 'edited by Henry Yule and Henri Cordier', y: '1903', u: G(12410), k: 'Older books, out of copyright' },
 pan: { t: 'The Panjab, North-West Frontier Province and Kashmir', a: 'Sir James Douie', y: '1916', u: G(24562), k: 'Older books, out of copyright' },
 akb: { t: 'Rulers of India: Akbar', a: 'G. B. Malleson', y: '1891', u: G(31572), k: 'Older books, out of copyright' },
 ass: { t: 'A Sketch of Assam', a: 'John Butler (published anonymously)', y: '1847', u: G(53670), k: 'Older books, out of copyright', n: 'An army officer’s account of a posting that began in 1840.' },
 kha: { t: 'The Khasis', a: 'P. R. T. Gurdon', y: '1914', u: G(12786), k: 'Older books, out of copyright' },
 man: { t: 'My Experiences in Manipur and the Naga Hills', a: 'Sir James Johnstone', y: '1896', u: G(37839), k: 'Older books, out of copyright' },
 lus: { t: 'The Lushei Kuki Clans', a: 'J. Shakespear', y: '1912', u: G(54160), k: 'Older books, out of copyright' },
 lho: { t: 'The Lhota Nagas', a: 'J. P. Mills', y: '1922', u: G(67795), k: 'Older books, out of copyright' },
 pl: { t: 'Pleiades: a gazetteer of past places', a: 'Pleiades project, with the Barrington Atlas of the Greek and Roman World', y: 'CC BY', u: 'https://pleiades.stoa.org/', k: 'Datasets', n: 'Greek and Latin names of Indian places, with scholarly references.' },
 ne: { t: 'Natural Earth, 1:10m', a: 'Natural Earth', y: 'public domain', u: 'https://www.naturalearthdata.com/', k: 'Datasets', n: 'Coastlines, rivers, and the modern English spelling of city names.' },
 soi: { t: 'Administrative Boundary Database, states', a: 'Survey of India', y: 'edition shared in 2023 and 2024', u: 'https://onlinemaps.surveyofindia.gov.in/Digital_Product_Show.aspx', k: 'Datasets', n: 'All modern state and national boundaries, simplified for display. Read from two public copies, which matched. This app has not been checked or certified by the Survey of India.' },
 pib: { t: 'Maps of newly formed Union Territories of Jammu Kashmir and Ladakh', a: 'Ministry of Home Affairs, India', y: '2 November 2019', u: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1590112', k: 'Papers and news' },
 eto: { t: 'ETOPO5 global relief', a: 'NOAA National Geophysical Data Center', y: '1988', u: 'https://www.ncei.noaa.gov/products/etopo-global-relief-model', k: 'Datasets', n: 'Heights used to paint the map, sharpened with Natural Earth shaded relief.' },
 day: { t: 'Ancient Seaports on the Eastern Coast of India', a: 'D. Dayalan', y: '2019', u: 'https://www.doi.org/10.22679/avs.2019.4.1.025', k: 'Papers and news' },
 kln: { t: 'It’s official: Kerala is now ‘Keralam’', a: 'Onmanorama', y: '26 August 2026', u: 'https://www.onmanorama.com/news/kerala/2026/08/26/its-official-kerala-is-now-keralam-as-centre-notifies-name-change.html', k: 'Papers and news' },
 ren: W('Renaming_of_cities_in_India'), hsi: W('History_of_South_India'), tl: W('Timeline_of_Indian_history'), maha: W('Mahajanapadas'),
 wCh: W('Chennai'), wBl: W('Bangalore'), wMd: W('Madurai'), wHa: W('Hampi'), wBa: W('Badami'), wMy: W('Mysore'), wKz: W('Kozhikode'), wKo: W('Kollam'), wKa: W('Kanchipuram'), wMm: W('Mahabalipuram'), wHy: W('Hyderabad'), wWa: W('Warangal'), wMc: W('Machilipatnam'), wTv: W('Thiruvananthapuram'), wTr: W('Tiruchirappalli'), wHl: W('Halebidu'), wPo: W('Pondicherry_(city)', 'Pondicherry (city)'), wMu: W('Muziris'),
 wDe: W('Delhi'), wAy: W('Ayodhya'), wAm: W('Amritsar'),
 wNE: W('Northeast_India'), wGu: W('Guwahati'), wAh: W('Ahom_kingdom'), wSi: W('Sivasagar'), wCp: W('Cherrapunji'), wAg: W('Agartala'), wKh: W('Kohima'), wMp: W('Manipur'), wAr: W('Arunachal_Pradesh', 'Arunachal Pradesh'),
};
globalThis.MAPS = {};
}
