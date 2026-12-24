/* Prüft die Tonerkennung mit künstlichen Ukulele-Klängen:  node tests/erkennung.js */
require('../audio.js'); const U = globalThis.UkuAudio;
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mix = (o, x, at, g) => { for (let i = 0; i < x.length && at + i < o.length; i++) if (at + i >= 0) o[at + i] += x[i] * g; };
const P = (sr, m, o = {}) => U.pluck(sr, m, 2.2, { rnd: R, cents: (R() - .5) * (o.det ?? 30), roll: 1.2 + R(), dirt: R() * .3, t60: .5 + R() * 2.5, pos: .15 + R() * .35 });
const noise = (o, g) => { for (let i = 0; i < o.length; i++) o[i] += (R() - .5) * g; };
function run(sr, x, mode, gap) { const ev = [], d = new U.Detector(sr, e => ev.push(e)); d.mode = mode; if (gap) d.gap = gap; for (let i = 0; i < x.length; i += 512) d.feed(x.subarray(i, i + 512)); return ev; }
const pct = (a, b) => (100 * a / b).toFixed(1) + ' %'; const rows = [];
const near = (ev, t, w = .06) => ev.filter(e => Math.abs(e.t - t) < w);
for (const sr of [44100, 48000]) for (const lvl of [.4, .03]) {
  // 1) leere Saiten nacheinander, vorherige klingen weiter
  let ok = 0, wrong = 0, miss = 0, extra = 0, N = 0;
  for (let k = 0; k < 40; k++) { const n = 10, sp = .75, x = new Float32Array(sr * (n * sp + 2)); noise(x, .002); const w = [];
    for (let i = 0; i < n; i++) { const s = R() * 4 | 0; w.push(s); mix(x, P(sr, U.OPEN[s]), sr * (.6 + i * sp) | 0, lvl * (.5 + R() * .5)); }
    const ev = run(sr, x, 'note'); w.forEach((s, i) => { N++; const h = near(ev, .6 + i * sp); if (!h.length) miss++; else if (!h[0].strum && U.openString(h[0]) === s) ok++; else wrong++; }); extra += Math.max(0, ev.length - n); }
  rows.push([`Leere Saiten ${sr} Pegel ${lvl}`, pct(ok, N), `falsch ${wrong}, verpasst ${miss}, zusätzlich ${extra} von ${N}`]);
  // 2) Melodietöne im Takt mit Rassel
  ok = wrong = miss = extra = N = 0; const mel = [60, 62, 64, 65, 67, 69, 71, 72];
  for (let k = 0; k < 40; k++) { const n = 12, sp = .4, x = new Float32Array(sr * (n * sp + 2)); noise(x, .002);
    for (let b = 0; b < n * 2; b++) { const at = sr * (.6 + b * sp / 2) | 0; let l = 0; for (let i = 0; i < sr * .04; i++) { const r = R() - .5; x[at + i] += (r - l) * .012 * (lvl / .4) * Math.exp(-i / (sr * .01)); l = r; } }
    const w = []; for (let i = 0; i < n; i++) { const m = mel[R() * 8 | 0]; w.push(m); const p = P(sr, m, { det: 20 }); const c = sr * sp * 1.05 | 0; for (let q = c; q < p.length; q++) p[q] *= Math.exp(-(q - c) / (sr * .05)); mix(x, p, sr * (.6 + i * sp) | 0, lvl * (.6 + R() * .4)); }
    const ev = run(sr, x, 'note', .1); w.forEach((m, i) => { N++; const h = near(ev, .6 + i * sp); if (!h.length) miss++; else if (h.some(e => e.midi === m)) ok++; else wrong++; }); extra += Math.max(0, ev.length - n); }
  rows.push([`Melodie im Takt ${sr} Pegel ${lvl}`, pct(ok, N), `falsch ${wrong}, verpasst ${miss}, zusätzlich ${extra} von ${N}`]);
  // 3) Griffe, langsam geschrubbt
  const names = ['offen', ...Object.keys(U.CHORDS)]; const res = {}; let slackBad = 0, others = 0;
  for (const c of names) for (let k = 0; k < 40; k++) { const x = new Float32Array(sr * 2.5); noise(x, .002); const ms = c === 'offen' ? U.OPEN : U.chordMidis(c); let at = .6; for (const m of ms) { mix(x, P(sr, m, { det: 24 }), sr * at | 0, lvl * (.35 + R() * .65)); at += .01 + R() * .05; }
    const e = run(sr, x, 'chord', .5)[0]; res[c] = res[c] || 0; if (e && c !== 'offen' && U.chordOk(e, c, .03)) res[c]++; if (e && c === 'offen') { others++; if (['C', 'Am', 'C7', 'F', 'G7'].some(t => U.chordOk(e, t, .03))) slackBad++; } }
  rows.push([`Griffe ${sr} Pegel ${lvl}`, names.slice(1).map(c => c + ' ' + pct(res[c], 40)).join(', '), `leere Saiten fälschlich als Griff: ${slackBad}/${others}`]);
  // 4) Schrubber wird nicht als Einzelton gezählt; Klatschen/Rauschen wird ignoriert
  let st = 0, cl = 0; for (let k = 0; k < 40; k++) { const x = new Float32Array(sr * 2); noise(x, .002); U.OPEN.forEach((m, i) => mix(x, P(sr, m), sr * (.6 + i * .012) | 0, lvl * (.6 + R() * .4))); const e = run(sr, x, 'note')[0]; if (e && e.strum) st++;
    const y = new Float32Array(sr * 2); noise(y, .002); for (let i = 0; i < sr * .15; i++) y[(sr * .6 | 0) + i] += (R() - .5) * lvl * 2 * Math.exp(-i / (sr * .03)); if (run(sr, y, 'note').length) cl++; }
  rows.push([`Schrubber/Klatschen ${sr} Pegel ${lvl}`, `Schrubber erkannt ${st}/40`, `Klatschen als Ton gewertet ${cl}/40`]);
}
for (const m of [57, 60, 63.7, 67, 69.3]) { const x = P(48000, m, { det: 0 }).subarray(4800, 4800 + 4096); rows.push(['Stimmhilfe ' + m, (U.pitchOf(x, 48000) ?? NaN).toFixed(2), '']); }
rows.forEach(r => console.log(r[0].padEnd(40), r[1], ' ', r[2]));
