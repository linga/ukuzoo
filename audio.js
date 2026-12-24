/* UkuZoo – Klang: Ukulele-Synthesizer und Tonerkennung.
   Läuft komplett auf dem Gerät. Es wird nichts aufgenommen oder gespeichert. */
(function (root) {
'use strict';

const STRINGS = ['G', 'C', 'E', 'A'];
const OPEN = [67, 60, 64, 69];                       // G4 C4 E4 A4
const CHORDS = {                                     // Bünde für G C E A, dazu die Finger
  C:  { frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3] },
  Am: { frets: [2, 0, 0, 0], fingers: [2, 0, 0, 0] },
  C7: { frets: [0, 0, 0, 1], fingers: [0, 0, 0, 1] },
  F:  { frets: [2, 0, 1, 0], fingers: [2, 0, 1, 0] },
  G7: { frets: [0, 2, 1, 2], fingers: [0, 2, 1, 3] }
};
const chordMidis = c => CHORDS[c].frets.map((f, i) => OPEN[i] + f);
/* Verschiebung in Halbtönen, falls die Ukulele insgesamt höher oder tiefer gestimmt ist */
let shift = 0;
const setShift = s => { shift = s || 0; };
const freq = m => 440 * Math.pow(2, (m + shift - 69) / 12);

/* Gezupfte Saite (Karplus-Strong mit Feinstimmung) */
function pluck(sr, midi, secs, opt) {
  opt = opt || {};
  const rnd = opt.rnd || Math.random, f = freq(midi + (opt.cents || 0) / 100);
  const n = Math.floor(sr * secs), out = new Float32Array(n);
  const per = sr / f - 0.5, L = Math.floor(per), a = (1 - (per - L)) / (1 + (per - L));
  const line = new Float32Array(L);
  // Auslenkung wie beim Zupfen (Dreieck an der Zupfstelle), dazu etwas Fingergeräusch
  const pos = opt.pos || 0.3, dirt = opt.dirt == null ? 0.12 : opt.dirt;
  let mean = 0, lp = 0;
  for (let i = 0; i < L; i++) {
    let v = 0; for (let h = 1; h <= 12; h++) v += Math.sin(Math.PI * h * pos) / Math.pow(h, opt.roll || 1.7) * Math.sin(2 * Math.PI * h * i / L);
    lp += 0.5 * ((rnd() * 2 - 1) - lp); line[i] = v + dirt * lp; mean += line[i];
  }
  mean /= L; for (let i = 0; i < L; i++) line[i] -= mean;
  const damp = Math.pow(0.001, 1 / (f * (opt.t60 || 1.6)));
  let idx = 0, prev = 0, apx = 0, apy = 0, peak = 1e-6;
  for (let i = 0; i < n; i++) {
    const x = line[idx], avg = 0.5 * (x + prev) * damp; prev = x;
    const y = a * avg + apx - a * apy; apx = avg; apy = y;
    line[idx] = y; idx = (idx + 1) % L; out[i] = x;
    if (Math.abs(x) > peak) peak = Math.abs(x);
  }
  const fade = Math.min(n, Math.floor(sr * 0.05));
  for (let i = 0; i < n; i++) out[i] = out[i] / peak * Math.min(1, i / 40) * Math.min(1, (n - i) / fade);
  return out;
}

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, ang = -2 * Math.PI / len;
    for (let k = 0; k < h; k++) {
      const wr = Math.cos(ang * k), wi = Math.sin(ang * k);
      for (let i = k; i < n; i += len) {
        const j = i + h, xr = re[j] * wr - im[j] * wi, xi = re[j] * wi + im[j] * wr;
        re[j] = re[i] - xr; im[j] = im[i] - xi; re[i] += xr; im[i] += xi;
      }
    }
  }
}

const NFFT = 16384, LO = 59, HI = 76;

/* Hört auf Anschläge und meldet pro Anschlag: Ton, Schrubber ja/nein, bester Griff */
class Detector {
  constructor(sr, onEvent) {
    this.sr = sr; this.on = onEvent; this.mode = 'note'; this.gap = 0.25;
    this.size = 1 << 17; this.buf = new Float32Array(this.size);
    this.n = 0; this.hop = 256; this.next = 1024;
    this.env = []; this.hf = []; this.noise = 0; this.noiseHf = 0;
    this.lastOnset = -1e9; this.pend = []; this.hpx = 0; this.hpy = 0; this.level = 0; this.muteUntil = 0;
    this.hpA = Math.exp(-2 * Math.PI * 220 / sr); this.lpA = 1 - Math.exp(-2 * Math.PI * 4500 / sr); this.hx2 = 0; this.hy2 = 0; this.lp = 0;
  }
  /* Bis jetzt + secs nichts werten (die App spricht oder spielt selbst) */
  mute(secs) { this.muteUntil = Math.max(this.muteUntil, this.n + secs * this.sr); this.pend = []; }
  unmute(tail) { this.muteUntil = this.n + (tail || 0) * this.sr; this.pend = []; }
  feed(chunk) {
    for (let i = 0; i < chunk.length; i++) {
      const x = chunk[i], y = this.hpA * (this.hpy + x - this.hpx);
      this.hpx = x; this.hpy = y;
      const z = this.hpA * (this.hy2 + y - this.hx2); this.hx2 = y; this.hy2 = z; this.lp += this.lpA * (z - this.lp);
      this.buf[this.n & (this.size - 1)] = this.lp; this.n++;
      if (this.n >= this.next) { this.step(); this.next += this.hop; }
    }
  }
  step() {
    const m = this.size - 1, W = 1024; let e = 0, h = 0;
    for (let i = this.n - W; i < this.n; i++) {
      const a = this.buf[i & m], b = this.buf[(i - 1) & m], c = this.buf[(i - 2) & m];
      const d = a - 2 * b + c; e += a * a; h += d * d;
    }
    e = Math.sqrt(e / W); h = Math.sqrt(h / W); this.level = e;
    this.env.push(e); this.hf.push(h);
    if (this.env.length > 40) { this.env.shift(); this.hf.shift(); }
    const up = 1.0015, dn = 0.97;
    if (this.n < 3000) { this.noise = Math.max(this.noise, e); this.noiseHf = Math.max(this.noiseHf, h); }
    this.noise = e < this.noise ? this.noise * dn + e * (1 - dn) : Math.min(this.noise * up, e);
    this.noiseHf = h < this.noiseHf ? this.noiseHf * dn + h * (1 - dn) : Math.min(this.noiseHf * up, h);
    const L = this.env.length;
    if (L >= 24 && this.n > this.muteUntil) {
      let e1 = 0, e0 = 0, h1 = 0, h0 = 0;
      for (let i = L - 4; i < L; i++) { e1 = Math.max(e1, this.env[i]); h1 = Math.max(h1, this.hf[i]); }
      for (let i = L - 20; i < L - 8; i++) { e0 = Math.max(e0, this.env[i]); h0 = Math.max(h0, this.hf[i]); }
      const loud = e1 > Math.max(0.00004, this.noise * 2.2);
      if (loud && (e1 > 1.5 * e0 || (h1 > 2 * h0 && h1 > 4 * this.noiseHf)) &&
          this.n - this.lastOnset > this.gap * this.sr) {
        this.lastOnset = this.n;
        this.pend.push(this.n - 768);
      }
    }
    const lead = this.mode === 'chord' ? 0.22 : 0.012, len = this.mode === 'chord' ? 8192 : 6144;
    while (this.pend.length && this.n >= this.pend[0] + lead * this.sr + len) this.analyse(this.pend.shift(), lead, len);
  }
  last(len) { const o = new Float32Array(len); for (let i = 0; i < len; i++) o[i] = this.buf[(this.n - len + i) & (this.size - 1)]; return o; }
  rms(a, len) { let e = 0; for (let i = 0; i < len; i++) { const v = this.buf[(a + i) & (this.size - 1)]; e += v * v; } return Math.sqrt(e / len); }
  spectrum(start, len) {
    const re = new Float64Array(NFFT), im = new Float64Array(NFFT), m = this.size - 1;
    for (let i = 0; i < len; i++) {
      const p = start + i; if (p < 0) continue;
      re[i] = this.buf[p & m] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (len - 1)));
    }
    fft(re, im);
    const mag = new Float64Array(3000);
    for (let i = 0; i < 3000; i++) mag[i] = Math.hypot(re[i], im[i]) * 4 / len;
    return mag;
  }
  peak(mag, midi, cents) {
    const c = freq(midi) * NFFT / this.sr, w = Math.pow(2, cents / 1200);
    const a = Math.max(1, Math.floor(c / w)), b = Math.min(2998, Math.ceil(c * w));
    let best = 0, bi = a;
    for (let i = a; i <= b; i++) if (mag[i] > best) { best = mag[i]; bi = i; }
    return { v: best, i: bi };
  }
  /* Spektrum ohne Raumrauschen, gestaucht: So zählen auch leise Teiltöne,
     und ein Mikrofon ohne Bass (fehlender Grundton) stört nicht. */
  clean(mag) {
    const lo = Math.round(225 * NFFT / this.sr), hi = Math.min(2990, Math.round(3200 * NFFT / this.sr)), B = 90, P = new Float64Array(3000);
    let top = 0; const fl = [];
    for (let i = lo; i < hi; i += B) fl.push(Array.from(mag.slice(i, Math.min(hi, i + B))).sort((x, y) => x - y)[Math.floor(Math.min(B, hi - i) * 0.35)]);
    for (let i = lo; i < hi; i++) { const f = fl[Math.floor((i - lo) / B)]; P[i] = Math.max(0, mag[i] - 3 * f); if (P[i] > top) top = P[i]; }
    let sum = 0; for (let i = lo; i < hi; i++) { P[i] = P[i] > 0.02 * top ? Math.pow(P[i] / top, 0.6) : 0; sum += P[i]; }
    return { P, lo, hi, sum, top, floor: fl.sort((x, y) => x - y)[fl.length >> 1] };
  }
  /* Wie gut erklärt Ton m das Spektrum? (Anteil der Energie, Vollständigkeit der Teiltöne) */
  fit(c, m, used) {
    const f0 = freq(m) * NFFT / this.sr, w = Math.pow(2, 42 / 1200); let e = 0, r = 0, rs = 0; const W = [1, 1, .8, .6, .45, .3, .2, .15];
    for (let h = 1; h <= 8; h++) {
      const x = f0 * h, a = Math.max(c.lo, Math.floor(Math.min(x / w, x - 7))), b = Math.min(c.hi - 1, Math.ceil(Math.max(x * w, x + 7))); if (a >= c.hi) break;
      let mx = 0; for (let i = a; i <= b; i++) { if (used && used[i]) continue; e += c.P[i]; if (c.P[i] > mx) mx = c.P[i]; }
      r += W[h - 1] * Math.min(1, mx / 0.35); rs += W[h - 1];
    }
    return { e: e / (c.sum + 1e-12), r: r / rs };
  }
  mark(m, used) { const f0 = freq(m) * NFFT / this.sr, w = Math.pow(2, 55 / 1200); for (let h = 1; h <= 9; h++) for (let i = Math.floor(Math.min(f0 * h / w, f0 * h - 9)); i <= Math.max(f0 * h * w, f0 * h + 9) && i < 3000; i++) used[i] = 1; }
  analyse(on, lead, len) {
    const s0 = Math.round(on + lead * this.sr), post = this.spectrum(s0, len), pre = this.spectrum(on - len - 200, len);
    const ev = { t: on / this.sr, level: 0 };
    const r0 = this.rms(on - 4096, 3000), r1 = this.rms(on, 2048), r2 = this.rms(s0 + (len >> 1), len >> 1), nz = this.noise;
    ev.hold = Math.max(0, r2 - nz) / (Math.max(r1 - nz, 1e-7)); void r0;
    if (ev.hold < 0.06) return;                         // Klatschen, Klopfen
    if (this.mode === 'chord') { this.chord(ev, post); const c = this.clean(post); if (c.top < 5 * c.floor) return; return this.on(ev); }
    const diff = new Float64Array(3000); for (let i = 0; i < 3000; i++) diff[i] = Math.max(0, post[i] - 0.85 * pre[i]);
    const c = this.clean(diff); let best = LO, bs = 0, bf = null;
    for (let m = LO; m <= HI; m++) for (const o of [0, -.3, .3]) { const f = this.fit(c, m + o), v = f.e * (0.25 + 0.75 * f.r); if (v > bs) { bs = v; best = m + o; bf = f; } }
    // Mehrere Saiten zugleich? Was bleibt übrig, wenn man den besten Ton abzieht?
    const used = new Uint8Array(3000); this.mark(best, used); let strings = 1, rest = 0;
    const others = OPEN.filter(m => Math.abs(m - best) > 1).map(m => this.fit(c, m, used)).sort((x, y) => y.e - x.e);
    if (others[0]) rest = others[0].e; strings += others.filter(f => f.e > 0.09).length;
    ev.strum = strings >= 3 && bf.e < 0.62; ev.share = bf.e; ev.rest = rest;
    if (!ev.strum && (bf.e < 0.4 || bf.r < 0.2)) return;
    if (Math.max(...c.P) === 0 || c.top < 6 * this.floorOf(post)) return;
    if (c.top < 0.12 * Math.max(...post.slice(c.lo, c.hi))) return; // nur Nachklang
    // Genaue Tonhöhe aus den stärksten Teiltönen
    let pw = 0, ps = 0; for (let h = 1; h <= 4; h++) { const p = this.peak(diff, best + 12 * Math.log2(h), 45); if (p.i < c.lo || p.i > c.hi || c.P[p.i] < 0.25) continue; const y0 = diff[p.i - 1], y1 = diff[p.i], y2 = diff[p.i + 1], d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1); const w = p.v * h; ps += w * (69 + 12 * Math.log2((p.i + d) * this.sr / NFFT / 440 / h)); pw += w; }
    ev.pitch = pw ? ps / pw - shift : best; ev.midi = Math.round(ev.pitch); ev.level = c.top;
    this.on(ev);
  }
  floorOf(mag) { const a = Array.from(mag.slice(80, 1000)).sort((x, y) => x - y); return a[a.length * 0.35 | 0]; }
  /* Griff-Erkennung: Welche Grundtöne sind da, welche fehlen?
     Der hohe C-Ton (72) steckt auch als Oberton im tiefen C, deshalb zählt bei C das Fehlen von A. */
  chord(ev, mag) {
    const fl = this.floorOf(mag), v = NOTES.map(m => Math.max(0, this.peak(mag, m, 38).v - 2.5 * fl)); const ref = Math.max(...v) + 1e-9;
    v[0] = Math.max(v[0], Math.min(ref, this.peak(mag, 72, 38).v - 2.5 * fl)); // Grundton C fehlt vielen kleinen Mikrofonen
    // Der hohe C-Ton (72) strahlt auf die Nachbartöne ab, das zählt nicht als eigener Ton
    const hc = this.peak(mag, 72, 38).v; [[7, .3], [6, .03], [5, .02]].forEach(([i, k]) => { v[i] = Math.max(0, v[i] - k * hc); });
    const p = v.map(x => Math.max(0, Math.min(1, (20 * Math.log10(x / ref + 1e-9) + 30) / 14)));
    const sims = {};
    for (const k in SHAPES) {
      const S = SHAPES[k]; let s = 0, w = 0;
      NOTES.forEach((m, i) => { const g = S.has(m) ? 1 : 0.8; s += g * (S.has(m) ? p[i] : 1 - p[i]); w += g; });
      sims[k] = s / w;
    }
    ev.sims = sims; ev.chord = Object.keys(sims).reduce((a, b) => sims[a] >= sims[b] ? a : b);
    ev.strum = p.filter(x => x > 0.4).length >= 3;
  }
}
const NOTES = [60, 62, 64, 65, 67, 69, 70, 71];
const SHAPES = { offen: new Set(OPEN) };
for (const c in CHORDS) SHAPES[c] = new Set(chordMidis(c));

/* Passt der Anschlag zum gewünschten Griff? Etwas Nachsicht für kleine Finger. */
function chordOk(ev, want, slack) {
  if (!ev.sims || (!ev.strum && want !== 'Am' && want !== 'C')) return false;
  const s = ev.sims[want]; if (s < 0.58) return false;
  for (const k in ev.sims) if (k !== want && ev.sims[k] > s + slack) return false;
  return true;
}
/* Welche leere Saite war das? -1 = keine */
function openString(ev, reach) {
  let b = -1, d = reach || 1; OPEN.forEach((m, i) => { const x = Math.abs(ev.pitch - m); if (x < d) { d = x; b = i; } });
  return b;
}
/* Tonhöhe für die Stimmhilfe (McLeod-Verfahren) */
function pitchOf(x, sr) {
  const N = x.length, max = Math.floor(sr / 150), min = Math.floor(sr / 700), W = N - max; let e = 0;
  for (let i = 0; i < N; i++) e += x[i] * x[i];
  if (Math.sqrt(e / N) < 0.00005) return null;
  const r = new Float32Array(max + 1); let hi = 0;
  for (let t = min - 1; t <= max; t++) {
    let a = 0, m = 0; for (let i = 0; i < W; i++) { a += x[i] * x[i + t]; m += x[i] * x[i] + x[i + t] * x[i + t]; }
    r[t] = 2 * a / (m + 1e-9); if (t >= min && r[t] > hi) hi = r[t];
  }
  if (hi < 0.75) return null;
  for (let t = min; t < max; t++) if (r[t] > 0.92 * hi && r[t] >= r[t - 1] && r[t] >= r[t + 1]) {
    const d = (r[t - 1] - r[t + 1]) / (2 * (r[t - 1] - 2 * r[t] + r[t + 1]) || 1);
    return 69 - shift + 12 * Math.log2(sr / (t + d) / 440);
  }
  return null;
}
root.UkuAudio = { STRINGS, OPEN, CHORDS, chordMidis, freq, pluck, Detector, chordOk, openString, pitchOf, setShift };
})(typeof window !== 'undefined' ? window : globalThis);
