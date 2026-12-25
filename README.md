# Worn names

An atlas of Indian place names through time: South, North and North East India, plus an invented island.
Plain HTML and JavaScript. There is nothing to build.

- Run it locally: `python3 -m http.server` in this folder, then open http://localhost:8000
- Put it online: upload this whole folder to any static host (Cloudflare Pages, GitHub Pages, Netlify).
- Check the data: `node check.js`. It fails if any name, event or power lacks a source.
- Add a map: copy `maps/north-east.js`, add its picture and outline files, load it in `index.html` and add it to the picker.

## Sources
All sources are listed in `maps/sources.js` and in the app's Sources tab.
Text drawn from Wikipedia: CC BY-SA 4.0. Pleiades: CC BY 3.0. Natural Earth and NOAA ETOPO5: public domain.
The older books are out of copyright and come from Project Gutenberg.

## Before going public
State outlines come from Natural Earth and have no legal standing. India has rules on how its external
boundaries may be shown, so check the outlines against Survey of India maps first.
