# Worn names

An atlas of Indian place names through time: South, North and North East India, plus an invented island.
Plain HTML and JavaScript. There is nothing to build.

- Run it locally: `python3 -m http.server` in this folder, then open http://localhost:8000
- Put it online: upload this whole folder to any static host (Cloudflare Pages, GitHub Pages, Netlify).
- Check the data: `node check.js`. It fails if any name, event or power lacks a source.
- Rebuild the page for each place and the sitemap: `node pages.js`. Do this after any change in `maps/`.
- Add a map: copy `maps/north-east.js`, add its picture and outline files, load it in `index.html` and add it to the picker.

## Sources
All sources are listed in `maps/sources.js` and in the app's Sources tab.
Text drawn from Wikipedia: CC BY-SA 4.0. Pleiades: CC BY 3.0. Natural Earth and NOAA ETOPO5: public domain.
The older books are out of copyright and come from Project Gutenberg.

## Boundaries
Modern state and national boundaries are simplified from the Survey of India Administrative Boundary Database,
which India's 2021 geospatial guidelines name as the standard for political maps. The Survey of India has not
checked or certified this app. If it publishes a newer edition, the outlines in `maps/*-geo.js` need rebuilding.
