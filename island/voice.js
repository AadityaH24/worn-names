/* A small mouth: a buzz and a hiss pushed through moving resonances (formant synthesis). */
{
const I = globalThis.Isle, SR = I.SR = 22050;
const VOWELS = { a: [[760, 1250, 2550]], e: [[470, 1900, 2600]], i: [[290, 2250, 3000]], o: [[470, 860, 2450]], u: [[310, 780, 2300]], ø: [[400, 1520, 2250]], y: [[280, 1800, 2200]], ə: [[500, 1450, 2500]], ai: [[760, 1250, 2550], [340, 2100, 2800]], au: [[760, 1250, 2550], [360, 850, 2350]], ie: [[300, 2200, 2950], [480, 1880, 2600]], uo: [[320, 800, 2300], [500, 900, 2450]] };
/* consonants: place gives where the resonances bend to; hiss is [centre, width, loudness] */
const P = { lip: [280, 900, 2300], teeth: [300, 1550, 2600], ridge: [300, 1750, 2700], roof: [290, 2050, 2700], back: [290, 1650, 2100] };
const CONS = {
  p: { k: 'stop', at: P.lip, hiss: [900, 900, .35] }, b: { k: 'stop', at: P.lip, v: 1, hiss: [700, 700, .15] },
  t: { k: 'stop', at: P.ridge, hiss: [4200, 2200, .5] }, d: { k: 'stop', at: P.ridge, v: 1, hiss: [3600, 2000, .2] },
  k: { k: 'stop', at: P.back, hiss: [1900, 700, .6] }, g: { k: 'stop', at: P.back, v: 1, hiss: [1800, 700, .25] },
  f: { k: 'fric', at: P.lip, hiss: [5200, 5000, .2] }, v: { k: 'fric', at: P.lip, v: .5, hiss: [5000, 5000, .08] },
  θ: { k: 'fric', at: P.teeth, hiss: [6000, 4500, .17] }, ð: { k: 'fric', at: P.teeth, v: .55, hiss: [5600, 4500, .06] },
  s: { k: 'fric', at: P.ridge, hiss: [6400, 2200, .5] }, z: { k: 'fric', at: P.ridge, v: .5, hiss: [6200, 2200, .25] },
  ʃ: { k: 'fric', at: P.roof, hiss: [3000, 1500, .55] }, x: { k: 'fric', at: P.back, hiss: [1500, 700, .5] }, ɣ: { k: 'fric', at: P.back, v: .6, hiss: [1400, 700, .12] },
  tʃ: { k: 'aff', at: P.roof, hiss: [3100, 1500, .6] }, dʒ: { k: 'aff', at: P.roof, v: 1, hiss: [2900, 1500, .3] },
  h: { k: 'h' }, m: { k: 'nas', at: [270, 1000, 2200] }, n: { k: 'nas', at: [270, 1500, 2500] }, ŋ: { k: 'nas', at: [270, 1900, 2300] },
  l: { k: 'glide', at: [360, 1150, 2800], a: .6, d: .075 }, r: { k: 'glide', at: [420, 1200, 1600], a: .6, d: .075 }, w: { k: 'glide', at: [300, 650, 2200], a: .55, d: .07 }, j: { k: 'glide', at: [280, 2200, 3000], a: .55, d: .065 } };
const bare = p => p.replace('ˈ', '');

I.score = function (w) { // keyframes: time, three resonances, voice, hiss level, hiss centre, hiss width, breath
  const K = []; let t = .03; const f = (F, v, h = 0, hc = 3000, hw = 1500, br = 0) => K.push([t, ...F, v, h, hc, hw, br]);
  const F0 = VOWELS.ə[0]; K.push([0, ...F0, 0, 0, 3000, 1500, 0]); const many = w.filter(I.isV).length > 1; let peak = .1;
  w.forEach((p, i) => { const q = bare(p), str = p !== q, last = i === w.length - 1, vv = VOWELS[q];
    if (vv) { const len = (q === 'ə' ? .07 : str ? .17 : .105) + (vv.length > 1 ? .07 : 0) + (last ? .07 : 0), A = q === 'ə' ? .62 : str || !many ? 1 : .8; if (str || !many) peak = t + len * .35;
      t += .032; f(vv[0], A); if (vv.length > 1) { t += len * .3; f(vv[0], A); t += len * .4; f(vv[1], A * .95); t += len * .25; f(vv[1], A * .9); } else { t += len; f(vv[0], last ? A * .7 : A); } return; }
    const c = CONS[q], nx = w.slice(i + 1).find(I.isV), pv = w.slice(0, i).reverse().find(I.isV), nb = VOWELS[bare(nx || pv || 'ə')][0], [hc, hw, ha] = c.hiss || [3000, 1500, 0];
    if (c.k === 'h') { t += .02; f(nb, 0, 0, hc, hw, .5); t += .06; f(nb, .1, 0, hc, hw, .45); return; }
    if (c.k === 'nas') { t += .03; f(c.at, .42); t += last ? .1 : .055; f(c.at, last ? .25 : .42); return; }
    if (c.k === 'glide') { t += .035; f(c.at, c.a); t += c.d + (last ? .05 : 0) - .035; f(c.at, last ? .3 : c.a); return; }
    const loc = c.at.map((a, n) => n === 1 ? a * .7 + nb[1] * .3 : a), v = c.v || 0;
    if (c.k === 'fric') { t += .035; f(loc, v * .5, ha, hc, hw); t += last ? .12 : .075; f(loc, v * .5, ha * (last ? .6 : 1), hc, hw); t += .012; f(loc, v * .5, 0, hc, hw); return; }
    t += .028; f(loc, v * .16, 0, hc, hw); t += .055; f(loc, v * .14, 0, hc, hw); t += .003; f(loc, 0, ha, hc, hw);
    t += c.k === 'aff' ? .06 : .012; f(loc, 0, ha * .7, hc, hw); t += .012; f(loc, v * .5, 0, hc, hw, v ? 0 : .28); if (!v) { t += .022; f(loc.map((a, n) => (a + nb[n]) / 2), .1, 0, hc, hw, .22); }
  });
  t += .06; K.push([t, ...K[K.length - 1].slice(1, 4), 0, 0, 3000, 1500, 0]); t += .04; K.push([t, ...F0, 0, 0, 3000, 1500, 0]);
  return { K, dur: t, peak };
};
I.synth = function (w, pitch = 118) {
  const { K, dur, peak } = I.score(w), n = Math.ceil(dur * SR), out = new Float32Array(n), R = I.rng(5), cur = new Float32Array(9);
  const res = () => ({ a: 0, b: 0, c: 0, y1: 0, y2: 0 }), set = (r, f, bw) => { const e = Math.exp(-Math.PI * bw / SR); r.c = -e * e; r.b = 2 * e * Math.cos(2 * Math.PI * Math.min(f, SR * .47) / SR); r.a = 1 - r.b - r.c; }, run = (r, x) => { const y = r.a * x + r.b * r.y1 + r.c * r.y2; r.y2 = r.y1; r.y1 = y; return y; };
  const f1 = res(), f2 = res(), f3 = res(), f4 = res(), f5 = res(), nz = res(); set(f4, 3500, 260); set(f5, 4500, 320);
  let k = 0, ph = 0, last = 0, jit = 1, pn = 0, py = 0;
  for (let i = 0; i < n; i++) { const t = i / SR;
    if (i % 64 === 0) { while (k < K.length - 2 && K[k + 1][0] <= t) k++; const a = K[k], c = K[k + 1], u = Math.max(0, Math.min(1, (t - a[0]) / (c[0] - a[0] || 1))); for (let j = 0; j < 9; j++) cur[j] = a[j] + (c[j] - a[j]) * u;
      set(f1, cur[1], 70 + cur[8] * 200); set(f2, cur[2], 95); set(f3, cur[3], 140); set(nz, cur[6], cur[7]); }
    const f0 = pitch * jit * (1.12 - .34 * t / dur + .24 * Math.exp(-(((t - peak) / .13) ** 2)));
    ph += f0 / SR; if (ph >= 1) { ph -= 1; jit = 1 + (R() - .5) * .018; }
    const g = ph < .42 ? .5 - .5 * Math.cos(Math.PI * ph / .42) : ph < .6 ? Math.cos(Math.PI / 2 * (ph - .42) / .18) : 0, d = (g - last) * 14; last = g; // glottal pulse, differentiated by the lips
    const no = R() * 2 - 1, br = (no - .4 * pn); pn = no;
    const x = d * cur[4] + br * .55 * cur[8] + no * .035 * cur[4] * (ph < .5 ? 1 : .3);
    const y0 = run(f5, run(f4, run(f3, run(f2, run(f1, x))))), y = y0 - .62 * py; py = y0; // lift the treble
    out[i] = y + run(nz, no) * cur[5] * 1.1; }
  let m = 0; for (const v of out) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) out[i] *= .82 / (m || 1);
  return out;
};
let ctx, node;
I.hush = () => { try { node && node.stop(); } catch (e) {} node = null; };
/* Play a list of words with gaps; tell the caller which one is sounding. Call from a click. */
I.play = function (list, onword, gap = .28) {
  I.hush(); ctx = ctx || new (globalThis.AudioContext || globalThis.webkitAudioContext)(); ctx.resume();
  const bits = list.map(w => I.synth(w)), g = Math.round(gap * SR), buf = ctx.createBuffer(1, bits.reduce((a, x) => a + x.length + g, 0), SR), d = buf.getChannelData(0), marks = []; let o = 0;
  for (const x of bits) { marks.push(o / SR); d.set(x, o); o += x.length + g; }
  const n = node = ctx.createBufferSource(), room = ctx.createGain(), echo = ctx.createDelay(), eg = ctx.createGain(); room.gain.value = .9; echo.delayTime.value = .043; eg.gain.value = .13; n.buffer = buf; n.connect(room); n.connect(echo); echo.connect(eg); eg.connect(room); room.connect(ctx.destination); n.start();
  const t0 = ctx.currentTime; let at = -1;
  const tick = () => { if (node !== n) return onword(-1, true); const t = ctx.currentTime - t0; let i = marks.length - 1; while (i > 0 && marks[i] > t) i--; if (t > o / SR) { node = null; return onword(-1, true); } if (i !== at) onword(at = i, false); requestAnimationFrame(tick); }; tick();
};
}
