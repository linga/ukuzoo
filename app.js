/* UkuZoo – Spielablauf */
(function () {
'use strict';
const U = window.UkuAudio, { COL, NAMES, FR, HOLE, X0, X1 } = Art, S = U.STRINGS;
const $ = (q, r) => (r || document).querySelector(q), stage = $('#stage'), over = $('#over'), bg = $('#bg');
const el = (h, p) => { const t = document.createElement('template'); t.innerHTML = h.trim(); const n = t.content.firstChild; (p || stage).appendChild(n); return n; };
const pick = a => a[Math.random() * a.length | 0], clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ART = ['die gelbe', 'die grüne', 'die blaue', 'die rote'];
const DER = ['Die Giraffe', 'Das Chamäleon', 'Der Elefant', 'Der Affe'], DEN = ['die Giraffe', 'das Chamäleon', 'den Elefanten', 'den Affen'];

/* ---------- Speicher ---------- */
const KEY = 'ukuzoo-v1';
let save = { sterne: {}, offen: {}, alle: false, tuned: false, mic: '' };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); U.setShift(save.shift); } catch (e) { /* ohne Speicher geht es auch */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* egal */ } };

/* ---------- Ton: Ausgabe, Mikrofon, Stimme ---------- */
let ctx, out, det, stream, micNode, t0 = null, deafUntil = 0, talking = 0, listener = null, tunerCb = null;
let bufs = {};
function audioOn() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = ctx.createGain(); out.gain.value = .7; out.connect(ctx.destination); }
  return ctx.resume();
}
function tone(midi, when, gain, secs) {
  if (!ctx) return; const k = midi + '|' + (secs || 1.8);
  if (!bufs[k]) { const d = U.pluck(ctx.sampleRate, midi, secs || 1.8, { t60: 1.8 }); bufs[k] = ctx.createBuffer(1, d.length, ctx.sampleRate); bufs[k].copyToChannel(d, 0); }
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[k]; g.gain.value = gain || .6; s.connect(g).connect(out);
  const at = when || ctx.currentTime; s.start(at); deaf(at - ctx.currentTime + Math.min(secs || 1.8, .9)); return s;
}
const deaf = secs => { if (ctx) deafUntil = Math.max(deafUntil, ctx.currentTime + secs + .12); };
const strumTone = (c, gain) => U.chordMidis(c).forEach((m, i) => tone(m, ctx.currentTime + i * .035, gain || .4));
function jingle() { [60, 64, 67, 72, 76].forEach((m, i) => tone(m, ctx.currentTime + i * .12, .5)); }
function tick(at, strong) { // sehr hoch und leise, damit das Mikrofon nichts verwechselt
  const n = ctx.sampleRate * .04 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * .25));
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = 6500; g.gain.value = strong ? .32 : .16;
  s.connect(f).connect(g).connect(out); s.start(at);
}
const WORKLET = `registerProcessor('ohr',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(512);this.i=0}process(x){const c=x[0][0];if(c){for(let k=0;k<c.length;k++){this.b[this.i++]=c[k];if(this.i===512){this.port.postMessage({t:currentTime+(k+1-512)/sampleRate,b:this.b.slice()});this.i=0}}}return true}})`;
async function micOn() {
  if (det && stream && stream.getAudioTracks()[0].readyState === 'live') return true;
  const a = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 };
  if (!navigator.mediaDevices) throw new Error('kein Mikrofonzugriff');
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: save.mic ? Object.assign({ deviceId: { exact: save.mic } }, a) : a }); }
  catch (e) { if (!save.mic || e.name === 'NotAllowedError') throw e; save.mic = ''; store(); stream = await navigator.mediaDevices.getUserMedia({ audio: a }); }
  det = new U.Detector(ctx.sampleRate, heard); t0 = null;
  const src = ctx.createMediaStreamSource(stream);
  try {
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
    if (!micOn.ready) { await ctx.audioWorklet.addModule(url); micOn.ready = true; }
    micNode = new AudioWorkletNode(ctx, 'ohr'); micNode.port.onmessage = e => take(e.data.t, e.data.b);
  } catch (e) {
    micNode = ctx.createScriptProcessor(1024, 1, 1); micNode.onaudioprocess = e => take(ctx.currentTime - 1024 / ctx.sampleRate, e.inputBuffer.getChannelData(0).slice());
  }
  const still = ctx.createGain(); still.gain.value = 0; src.connect(micNode); micNode.connect(still).connect(ctx.destination);
  return true;
}
function micOff() { if (stream) stream.getTracks().forEach(t => t.stop()); if (micNode) micNode.disconnect(); stream = null; det = null; }
function take(t, b) { if (!det) return; t0 = t - det.n / det.sr; det.feed(b); if (tunerCb) tunerCb(b); }
function heard(ev) {
  ev.at = t0 + ev.t;
  if (talking || ev.at < deafUntil) return;
  if (listener) listener(ev);
}
let voice = null;
const synth = window.speechSynthesis;
function findVoice() { if (!synth) return; const v = synth.getVoices().filter(x => /^de/i.test(x.lang)); voice = v.find(x => x.voiceURI === save.stimme) || v.find(x => /natural/i.test(x.name) && /katja|seraphina|amala/i.test(x.name)) || v.find(x => /natural/i.test(x.name)) || v.find(x => /katja|google/i.test(x.name)) || v[0] || null; }
if (synth) { findVoice(); synth.addEventListener && synth.addEventListener('voiceschanged', findVoice); }

/* ---------- Ablauf: alles, was wartet, lässt sich beim Verlassen abbrechen ---------- */
class Weg extends Error {}
let run = { ab: [] };
function newRun() { const r = run; run = { ab: [], tot: false }; r.tot = true; r.ab.forEach(f => f()); listener = null; tunerCb = null; talking = 0; if (synth) synth.cancel(); if (det) { det.mode = 'note'; det.gap = .25; } delete document.body.dataset.soll; return run; }
function later(start) { const r = run; return new Promise((ok, no) => { if (r.tot) return no(new Weg()); let end = null; const stop = () => { if (end) end(); no(new Weg()); }; r.ab.push(stop); end = start(v => { const i = r.ab.indexOf(stop); if (i >= 0) r.ab.splice(i, 1); ok(v); }); }); }
const wait = ms => later(ok => { const t = setTimeout(ok, ms); return () => clearTimeout(t); });
const caption = t => { const c = $('#text'); if (c) c.textContent = t || ''; };
function say(t, shown) {
  caption(shown || t);
  return later(ok => {
    let done = false, tm; talking++; ear();
    const fin = () => { if (done) return; done = true; clearTimeout(tm); talking = Math.max(0, talking - 1); deaf(.12); ear(); ok(); };
    if (synth && voice) {
      const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = 'de-DE'; u.rate = save.tempo || 1.25; u.pitch = 1; u.onend = u.onerror = fin; say.u = u; if (synth.speaking || synth.pending) synth.cancel(); synth.speak(u);
      tm = setTimeout(fin, 2500 + t.length * 110);
    } else tm = setTimeout(fin, 500 + t.length * 18);
    return () => { done = true; clearTimeout(tm); };
  });
}
/* Nächster Anschlag, oder null nach ms */
const hear = ms => later(ok => { ear(); let t; const end = v => { clearTimeout(t); listener = null; ear(); ok(v); }; t = setTimeout(() => end(null), ms); listener = end; return () => { clearTimeout(t); listener = null; }; });
const go = (f, ...a) => { newRun(); Promise.resolve().then(() => f(...a)).catch(e => { if (!(e instanceof Weg)) { console.error(e); } }); };

/* ---------- Bühne ---------- */
function fit() { const k = Math.min(innerWidth / 1600, innerHeight / 900); for (const n of [stage, over]) n.style.transform = `scale(${k}) translate(-50%,-50%)`; }
addEventListener('resize', fit); fit();
const clear = () => { stage.innerHTML = ''; over.innerHTML = ''; uk = null; };
function knopf(ic, x, y, fn, cls, label, p) { const b = el(`<button class="knopf ${cls || ''}" style="left:${x}px;top:${y}px" aria-label="${label}">${Art.icon(ic)}</button>`, p); b.onclick = fn; return b; }
let uk = null, swing = [0, 0, 0, 0], from = [0, 0, 0, 0];
function ear() { const o = $('#ohr'); if (o) o.classList.toggle('an', !!listener && !talking && (!ctx || ctx.currentTime > deafUntil)); }
function ukulele(h, sp) { uk = Art.uke(h, sp); el(uk.svg); uk.s = [0, 1, 2, 3].map(i => $('#s' + i)); uk.hand = $('#hand'); swing = [0, 0, 0, 0]; }
/* 0 bis 1, gemessen am Raumrauschen, damit auch leise Mikrofone ausschlagen */
const pegel = () => det ? clamp(Math.log2((det.level + 1e-7) / (det.noise + 1e-7)) / 6, 0, 1) : 0;
function vib(i, fret, a) { swing[i] = a || 1; from[i] = fret || 0; }
const fretX = f => f ? FR[f] : X0;
function frame(now) {
  requestAnimationFrame(frame); ear();
  const o = $('#ohr'); if (o && det) o.style.setProperty('--pegel', (1 + pegel() * .5).toFixed(2));
  if (!uk) return;
  for (let i = 0; i < 4; i++) {
    if (swing[i] <= 0) continue; swing[i] *= .955; if (swing[i] < .02) swing[i] = 0;
    const y = uk.y(i), a = swing[i] * 30 * Math.sin(now * (.05 + i * .006)), x = fretX(from[i]);
    uk.s[i].setAttribute('d', `M${X0} ${y} H${x} Q${(x + X1) / 2} ${y + a} ${X1} ${y}`);
  }
}
requestAnimationFrame(frame);
/* Zeigen, welche Saite gezupft wird */
function show(i) {
  uk.s.forEach((s, k) => s.classList.toggle('dran', k === i)); const h = uk.hand;
  if (i < 0 || i == null) { h.setAttribute('visibility', 'hidden'); h.removeAttribute('class'); return; }
  h.setAttribute('visibility', 'visible'); h.setAttribute('transform', `translate(${HOLE - 4} ${uk.y(i)})`); h.setAttribute('class', 'zupf');
}
function showChord(c, hand) {
  const g = $('#punkte'); g.innerHTML = ''; uk.s.forEach(s => s.classList.remove('dran'));
  if (c) U.CHORDS[c].frets.forEach((f, i) => { if (!f) return; const x = (FR[f - 1] + FR[f]) / 2 + 14, y = uk.y(i);
    g.insertAdjacentHTML('beforeend', `<g class="punkt pocht"><circle cx="${x}" cy="${y}" r="34" fill="none" stroke="#fff" stroke-width="7"/><circle cx="${x}" cy="${y}" r="31" fill="${COL[S[i]]}" stroke="#fff" stroke-width="7"/><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" font-family="Grandstander">${U.CHORDS[c].fingers[i]}</text></g>`); });
  const h = uk.hand; if (!hand) { h.setAttribute('visibility', 'hidden'); h.removeAttribute('class'); return; }
  h.setAttribute('visibility', 'visible'); h.setAttribute('transform', `translate(${HOLE - 4} ${uk.y(0) - 40})`); h.style.setProperty('--weg', (uk.y(3) - uk.y(0) + 60) + 'px'); h.setAttribute('class', 'streich');
}
function figur(i, x, w, bottom, schlaf) {
  const k = S[i], f = el(`<div class="figur ${schlaf ? 'schlaf' : ''}" style="left:${x - w / 2}px;width:${w}px;bottom:${bottom}px;--f:${COL[k]}"><div class="innen">${Art.animal(k)}</div><div class="zzz">Z</div></div>`);
  f.onclick = () => { if (!listener) return; hop(f); vib(i); tone(U.OPEN[i]); }; return f;
}
function again(f, c) { f.classList.remove('hopp', 'schau'); void f.offsetWidth; f.classList.add(c); setTimeout(() => f.classList.remove(c), 800); }
const hop = f => again(f, 'hopp');
function funken(x, y, col, n) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < (n || 12); i++) { const s = el(`<div class="funke" style="left:${x - 13}px;top:${y - 13}px;color:${i % 3 ? col : '#FFD23F'}">${Art.icon('stern').replace('class="ic "', 'width="26" height="26"')}</div>`); const a = Math.random() * 6.3, r = 110 + Math.random() * 190;
    s.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 50}px) rotate(${Math.random() * 400}deg) scale(1.3)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * r * 1.15}px,${Math.sin(a) * r + 60}px) scale(.3)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => s.remove(); }
}
function spielfeld(scene, h, sp) {
  clear(); bg.innerHTML = Art.SCENE[scene](); ukulele(h, sp);
  el('<div id="text" aria-live="polite"></div>'); el(`<div id="ohr">${Art.icon('ohr')}<i></i></div>`);
  knopf('haus', 34, 30, () => go(karte), '', 'Zur Karte');
}
const LAMPE = { dschungel: '<path d="M50 88 C20 88 4 66 8 44 C20 46 28 52 32 58 C30 40 38 22 50 10 C62 22 70 40 68 58 C72 52 80 46 92 44 C96 66 80 88 50 88z"/>', berge: '<path d="M50 4 L80 36 L66 94 H34 L20 36z"/>', lager: '<path d="M38 6h24v10h12c12 14 14 48 0 62H62v14H38V78H26C12 64 14 30 26 16h12z"/>' };
function fortschritt(scene, n) { const f = el('<div id="fort"></div>'); for (let i = 0; i < n; i++) f.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100">${LAMPE[scene]}</svg>`); return i => f.children[i] && f.children[i].classList.add('an'); }
const LOB = ['Super!', 'Klasse!', 'Toll!', 'Prima!', 'Ja, genau!', 'Spitze!'];

/* ---------- Welt 1: Tiere wecken ---------- */
async function wecken(L) {
  spielfeld('wiese', 320, 58); det.mode = 'note';
  const n = L.set.length, w = n > 3 ? 285 : 310, tiere = {};
  L.set.forEach((s, k) => { tiere[s] = figur(s, 800 + (k - (n - 1) / 2) * (n > 3 ? 345 : 400), w, 326, true); });
  let fehl = 0; const sonne = $('#sonne'), nacht = $('#nachtlage');
  sonne.style.transition = 'transform 1.2s ease-out'; nacht.style.transition = 'opacity 1.2s';
  const tag = p => { sonne.style.transform = `translateY(${560 - 380 * p}px)`; nacht.style.opacity = 1 - p; }; tag(0);
  const frage = async s => {
    const f = tiere[s]; let falsch = 0, stumm = 0; f.classList.add('schlaf', 'dran'); show(s); document.body.dataset.soll = s;
    for (;;) {
      const e = await hear(9000);
      if (!e) { stumm++; await say(stumm % 2 ? `Zupf ${ART[s]} Saite!` : `Weck ${DEN[s]} auf!`); vib(s); tone(U.OPEN[s]); await wait(1100); continue; }
      const i = e.strum ? -2 : U.openString(e, n < 3 ? 1.6 : 1);
      if (i === s) break;
      falsch++; fehl++;
      if (i === -2) { [0, 1, 2, 3].forEach(k => vib(k)); if (falsch % 2) await say(`Nur ${ART[s]} Saite!`); }
      else { if (i >= 0) { vib(i); if (tiere[i]) again(tiere[i], 'schau'); } if (falsch % 2 === 0) { await say(`Das ist ${ART[s]} Saite.`); vib(s); tone(U.OPEN[s]); await wait(1000); } }
    }
    delete document.body.dataset.soll; vib(s, 0, 1.3); f.classList.remove('schlaf', 'dran'); hop(f); show(-1);
    const b = f.getBoundingClientRect(), z = stage.getBoundingClientRect(), k = 1600 / z.width; funken((b.left + b.width / 2 - z.left) * k, 400, COL[S[s]]);
  };
  for (const s of L.teach) { await say(`${DER[s]} schläft. Zupf ${ART[s]} Saite!`); vib(s); tone(U.OPEN[s]); show(s); tiere[s].classList.add('dran'); await wait(1000); await frage(s); await wait(700); await say(L.id === 'w1' ? 'Hurra, er ist wach! Und nochmal!' : 'Hurra! Jetzt alle zusammen!'); }
  fehl = 0; let last = -1, lauf = 0;
  for (let k = 0; k < L.n; k++) {
    let s; do s = pick(L.set); while (n > 1 && s === last && ++lauf > 0); if (s !== last) lauf = 0; last = s;
    await frage(s); tag((k + 1) / L.n); await wait(850);
  }
  for (const s of L.set) { tiere[s].classList.remove('schlaf'); hop(tiere[s]); }
  await wait(500); return fehl <= 2 ? 3 : fehl <= 6 ? 2 : 1;
}

/* ---------- Welt 2: Nachspielen ---------- */
async function echo(L) {
  spielfeld('dschungel', 320, 58); det.mode = 'note'; const an = fortschritt('dschungel', L.lens.length), tiere = {};
  L.set.forEach((s, k) => { tiere[s] = figur(s, 800 + (k - (L.set.length - 1) / 2) * 330, 255, 326); });
  const reihe = el('<div id="reihe"></div>'); let fehl = 0;
  const vor = async (m, erst) => { for (let i = 0; i < m.length; i++) { const s = m[i], b = reihe.children[i]; if (erst) b.style.visibility = 'visible'; b.classList.remove('geheim'); vib(s); tone(U.OPEN[s]); hop(tiere[s]); await wait(780); } if (L.geheim) { await wait(200); [...reihe.children].forEach(b => b.classList.contains('fertig') || b.classList.add('geheim')); } };
  await say(L.geheim ? 'Merk dir die Tiere und spiel sie nach!' : 'Schau, was die Tiere machen!');
  for (let r = 0; r < L.lens.length; r++) {
    const m = []; while (m.length < L.lens[r]) { const s = pick(L.set); if (m.length > 1 && m[m.length - 1] === s && m[m.length - 2] === s) continue; m.push(s); }
    if (new Set(m).size === 1) m[m.length - 1] = L.set.find(s => s !== m[0]);
    reihe.innerHTML = m.map(s => `<div class="blase" style="--f:${COL[S[s]]};visibility:hidden">${Art.head(S[s])}</div>`).join('');
    await vor(m, true); await say('Jetzt du!');
    let i = 0, falsch = 0;
    while (i < m.length) {
      const s = m[i], b = reihe.children[i]; b.classList.add('jetzt'); document.body.dataset.soll = s; if (!L.geheim || falsch > 1) show(s);
      const e = await hear(10000); b.classList.remove('jetzt');
      if (!e) { await say('Hör nochmal zu!'); await vor(m); continue; }
      const k = e.strum ? -2 : U.openString(e, 1);
      if (k === s) { vib(s); hop(tiere[s]); b.classList.remove('geheim'); b.classList.add('fertig'); show(-1); i++; falsch = 0; delete document.body.dataset.soll; continue; }
      fehl++; falsch++; if (k >= 0) { vib(k); if (tiere[k]) again(tiere[k], 'schau'); } else [0, 1, 2, 3].forEach(q => vib(q));
      if (k === -2) await say('Immer nur eine Saite!'); else if (falsch === 2) { await say('Hör nochmal zu!'); await vor(m); }
    }
    an(r); funken(800, 215, '#8FE36B', 16); await wait(500); if (r < L.lens.length - 1) await say(pick(LOB)); await wait(300);
  }
  return fehl <= 2 ? 3 : fehl <= 6 ? 2 : 1;
}

/* ---------- Welt 3 und 4: Griffe und Lieder ---------- */
function zauberBild(c) { let z = $('#zauber'); if (!z) z = el('<div id="zauber"></div>'); z.innerHTML = Art.sign(c) + `<b>${c}</b>`; z.style.visibility = 'visible'; return z; }
async function griff(c, st) {
  const z = zauberBild(c); showChord(c, true); document.body.dataset.soll = c; let falsch = 0, stumm = 0;
  for (;;) {
    const e = await hear(11000);
    if (!e) { stumm++; await say(stumm % 2 ? 'Drück auf die Punkte und streich über alle Saiten!' : 'Hör mal, so klingt es!'); if (stumm % 2 === 0) { strumTone(c); await wait(1200); } continue; }
    if (U.chordOk(e, c, falsch > 3 ? .16 : .03)) break;
    if (!e.strum && !e.sims) continue;
    falsch++; st.fehl++; [0, 1, 2, 3].forEach(i => vib(i, 0, .5));
    if (falsch % 2) await say(!e.strum ? 'Streich über alle vier Saiten!' : e.chord === 'offen' ? 'Drück ganz fest auf den Punkt!' : 'Fast! Schau, wo die Punkte sind.');
  }
  delete document.body.dataset.soll; U.CHORDS[c].frets.forEach((f, i) => vib(i, f, 1.2)); z.classList.remove('treffer'); void z.offsetWidth; z.classList.add('treffer'); uk.hand.setAttribute('visibility', 'hidden');
}
async function lehre(c) {
  const f = U.CHORDS[c].frets.filter(Boolean).length; zauberBild(c); showChord(c, true);
  await say(`Das ist der ${Art.SIGN[c][2]}-Griff. Drück mit ${f === 1 ? 'einem Finger auf den Punkt' : f + ' Fingern auf die Punkte'} und streich über alle Saiten!`.replace(' 2 ', ' zwei ').replace(' 3 ', ' drei '));
  U.CHORDS[c].frets.forEach((x, i) => vib(i, x)); strumTone(c); await wait(1300); await say('Jetzt du!'); await griff(c, { fehl: 0 }); funken(800, 330, Art.SIGN[c][0], 18); await wait(500); await say('Zauberhaft!');
}
const chordEar = () => { det.mode = 'chord'; det.gap = .55; };
async function griffe(L) {
  spielfeld('berge', 320, 58); chordEar(); const an = fortschritt('berge', L.list.length);
  const t = [figur(0, 180, 240, 326), figur(1, 440, 240, 326), figur(2, 1160, 240, 326), figur(3, 1420, 240, 326)], st = { fehl: 0 };
  for (const c of L.teach) await lehre(c);
  await say(L.teach.length ? 'Zaubere die Kristalle an!' : 'Achtung, der Griff wechselt!');
  for (let k = 0; k < L.list.length; k++) { const c = L.list[k]; if (k && c !== L.list[k - 1]) await say(Art.SIGN[c][2] + '!'); await griff(c, st); an(k); funken(800, 330, Art.SIGN[c][0], 14); t.forEach((f, i) => setTimeout(() => hop(f), i * 70)); await wait(1000); }
  return st.fehl <= 2 ? 3 : st.fehl <= 6 ? 2 : 1;
}
async function lied(L) {
  spielfeld('lager', 320, 58); chordEar(); const an = fortschritt('lager', L.song.length);
  const t = [figur(0, 170, 235, 326), figur(1, 420, 235, 326), figur(2, 1230, 235, 326), figur(3, 1450, 235, 326)], st = { fehl: 0 }, bald = el('<div id="bald"></div>');
  for (const c of L.teach) await lehre(c);
  zauberBild(L.song[0][0]); showChord(L.song[0][0], true);
  await say(`${L.name}! Bei jedem Griff geht das Lied weiter.`);
  for (let k = 0; k < L.song.length; k++) {
    const [c, mel, text] = L.song[k]; bald.innerHTML = L.song.slice(k + 1, k + 4).map(x => `<span>${Art.sign(x[0])}</span>`).join(''); caption(text);
    await griff(c, st); an(k); caption('♪ ' + text); const beat = .4; let at = ctx.currentTime + .05; for (const [m, d] of mel) { tone(m, at, .75, Math.max(1, d * beat + .6)); at += d * beat; }
    deaf(at - ctx.currentTime); t.forEach((f, i) => setTimeout(() => hop(f), i * 90)); await wait((at - ctx.currentTime) * 1000 + 60);
  }
  caption(''); funken(800, 330, '#FFD23F', 26); await wait(700); return st.fehl <= 3 ? 3 : st.fehl <= 8 ? 2 : 1;
}

/* ---------- Welt 5: im Takt ---------- */
let versatz = .05; // gleicht die Mikrofon-Verzögerung aus und lernt mit
async function takt(L, T) {
  spielfeld('buehne', 560, 106); const beat = 60 / (L.bpm * T.f), t = S.map((_, i) => figur(i, 250 + i * 215, 185, 566));
  const g = $('#noten'), urteil = el('<div id="urteil"></div>'); const ys = [0, 1, 2, 3].map(uk.y);
  g.insertAdjacentHTML('beforebegin', `<rect x="${HOLE - 46}" y="${ys[0] - 58}" width="92" height="${ys[3] - ys[0] + 116}" rx="46" fill="none" stroke="#fff" stroke-width="8" opacity=".85"/>`);
  await say('Zupf, wenn die Kugel im Ring ist!');
  const start = ctx.currentTime + 4 * beat + .3;
  const N = L.notes.map(([b, a, f]) => {
    const grp = document.createElementNS('http://www.w3.org/2000/svg', 'g'), ch = typeof a === 'string';
    grp.innerHTML = ch ? `<rect x="-52" y="${ys[0] - 46}" width="104" height="${ys[3] - ys[0] + 92}" rx="40" fill="${Art.SIGN[a][0]}" stroke="#fff" stroke-width="7"/><svg x="-42" y="${ys[0] - 34}" width="84" height="84" viewBox="0 0 100 100" fill="#fff" stroke="#2a1d3a" stroke-width="5">${Art.SIGN[a][1]}</svg><text y="${uk.cy + 30}" text-anchor="middle" font-size="58" font-weight="900" fill="#2a1d3a">${a}</text><g transform="translate(0 ${uk.cy + 92})">${U.CHORDS[a].frets.map((x, i) => `<circle cx="${-36 + i * 24}" r="13" fill="${x ? COL[S[i]] : '#fff'}"/>${x ? `<text x="${-36 + i * 24}" y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${x}</text>` : ''}`).join('')}</g>`
      : `<circle cy="${ys[a]}" r="45" fill="${COL[S[a]]}" stroke="#fff" stroke-width="8"/><text y="${ys[a] + 17}" text-anchor="middle" font-size="50" font-weight="900" fill="#fff">${f || ''}</text>`;
    grp.setAttribute('visibility', 'hidden'); g.appendChild(grp);
    return { t: start + b * beat, ch, c: a, s: a, f, midi: ch ? 0 : U.OPEN[a] + f, grp, st: 0 };
  });
  const ende = N[N.length - 1].t + 1.6; let tk = 0, treffer = 0, serie = 0; const dts = [];
  const ruf = (s, c) => { urteil.textContent = s; urteil.style.color = c; urteil.getAnimations().forEach(a => a.cancel()); urteil.animate([{ opacity: 1, scale: .6 }, { opacity: 1, scale: 1.2, offset: .25 }, { opacity: 0, scale: 1 }], { duration: 800, fill: 'forwards' }); };
  const los = e => {
    const at = e.at - versatz; let best = null, bd = T.win + .04;
    for (const n of N) { if (n.st) continue; const d = Math.abs(at - n.t); if (d < bd && (n.ch ? e.sims && U.chordOk(e, n.c, .06) : !e.sims && Math.abs(e.pitch - n.midi) < .8)) { bd = d; best = n; } }
    if (!best) { if (!e.sims) { const i = U.openString(e, 1); if (i >= 0) vib(i, 0, .4); } return; }
    best.st = 1; treffer++; serie++; const dt = at - best.t; dts.push(dt); if (dts.length >= 4) { const m = dts.slice(-8).sort((a, b) => a - b); versatz = clamp(versatz + m[m.length >> 1] * .3, -.05, .3); dts.length = Math.min(dts.length, 40); }
    if (best.ch) { U.CHORDS[best.c].frets.forEach((f, i) => vib(i, f)); t.forEach(hop); } else { vib(best.s, best.f); hop(t[best.s]); }
    best.grp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
    funken(HOLE, 340 + (best.ch ? uk.cy : ys[best.s]), best.ch ? Art.SIGN[best.c][0] : COL[S[best.s]], 8);
    ruf(Math.abs(dt) < T.win * .45 ? (serie > 0 && serie % 10 === 0 ? serie + ' am Stück!' : 'Perfekt!') : 'Gut!', '#FFD23F');
  };
  caption(''); deafUntil = 0;
  await later(ok => {
    let raf, lastMode = '';
    listener = los;
    const loop = () => {
      const now = ctx.currentTime;
      while (start + (tk - 4) * beat < now + .12 && start + (tk - 4) * beat < ende - 1.2) { const at = start + (tk - 4) * beat; if (at > now) tick(at, tk % 4 === 0); if (tk < 4) { const z = String(4 - tk); setTimeout(() => $('#urteil') && ruf(z, '#fff'), (at - now) * 1000); } tk++; }
      let nx = null;
      for (const n of N) {
        const dt = n.t - now; if (dt > T.look) continue;
        if (n.st !== 1) { n.grp.setAttribute('visibility', 'visible'); n.grp.setAttribute('transform', `translate(${HOLE - dt / T.look * (HOLE - 130)} 0)`); }
        if (!n.st && now > n.t + T.win + versatz + (n.ch ? .5 : .22)) { n.st = 2; serie = 0; n.grp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }); }
        if (!n.st && !nx) nx = n;
      }
      if (nx) { document.body.dataset.soll = JSON.stringify([nx.t, nx.ch ? nx.c : nx.midi]); const m = nx.ch ? 'chord' : 'note'; if (m !== lastMode) { lastMode = m; det.mode = m; det.gap = nx.ch ? .4 : .1; } if (nx.ch) { if (uk.now !== nx.c) { uk.now = nx.c; showChord(nx.c, false); } } else if (uk.now !== nx.s + '/' + nx.f) { uk.now = nx.s + '/' + nx.f; punkt(nx.s, nx.f); } }
      if (now > ende) { listener = null; ok(); return; } raf = requestAnimationFrame(loop);
    };
    loop(); return () => cancelAnimationFrame(raf);
  });
  const q = treffer / N.length; document.body.dataset.quote = q.toFixed(2); return q >= .85 ? 3 : q >= .6 ? 2 : q >= .35 ? 1 : 0;
}
function punkt(i, f) { const g = $('#punkte'); g.innerHTML = f ? `<g opacity=".95"><circle cx="${(FR[f - 1] + FR[f]) / 2 + 14}" cy="${uk.y(i)}" r="40" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="14 10"/></g>` : ''; }

/* ---------- Level starten und Ergebnis ---------- */
const ALL = WORLDS.flatMap((w, wi) => w.levels.map(l => Object.assign(l, { wi, scene: w.scene })));
const best = id => Math.max(0, ...[].concat(save.sterne[id] || 0));
const offen = i => save.alle || i === 0 || save.offen[ALL[i].id] || best(ALL[i].id) > 0 || best(ALL[i - 1].id) > 0;
const stars = (n, s) => [0, 1, 2].map(i => Art.icon('stern', i < n ? 'an' : '')).join('');
async function spiele(i, T) {
  const L = ALL[i];
  if (L.kind === 'takt' && !T) return tempo(i);
  await audioOn(); try { await micOn(); } catch (e) { return keinMikro(e, () => go(spiele, i, T)); }
  const n = await ({ wecken, echo, griffe, lied, takt })[L.kind](L, T);
  show(-1); if (T) { const a = [].concat(save.sterne[L.id] || [0, 0, 0]); a[T.k] = Math.max(a[T.k] || 0, n); save.sterne[L.id] = a; } else save.sterne[L.id] = Math.max(best(L.id), n); store();
  await ergebnis(i, n, T);
}
async function ergebnis(i, n, T) {
  over.innerHTML = ''; el('<div class="schleier"></div>', over); const g = el(`<div id="gross">${stars(n)}</div>`, over); [...g.children].forEach((s, k) => s.style.animationDelay = k * .35 + 's');
  el('<div id="text"></div>', over).style.top = '400px'; $('#stage #text') && $('#stage #text').remove();
  knopf('nochmal', 480, 560, () => go(spiele, i, T), 'mittel', 'Nochmal spielen', over);
  const next = i + 1 < ALL.length && n > 0;
  if (next) knopf('play', 695, 520, () => go(spiele, i + 1), 'gross gruen los', 'Nächstes Level', over);
  knopf('haus', next ? 980 : 800, 560, () => go(karte), 'mittel', 'Zur Karte', over);
  if (n) jingle(); await wait(1200);
  await say(n === 3 ? 'Wow, drei Sterne!' : n === 2 ? 'Klasse, zwei Sterne!' : n === 1 ? 'Super, geschafft!' : 'Das war schwer. Probier es nochmal!');
}
function sternReihe(n) { return `<div class="sterne">${stars(n)}</div>`; }
async function tempo(i) {
  clear(); bg.innerHTML = Art.SCENE.buehne(); el('<div id="text"></div>'); knopf('haus', 34, 30, () => go(karte), '', 'Zur Karte');
  const a = [].concat(save.sterne[ALL[i].id] || [0, 0, 0]);
  TEMPI.forEach((T, k) => { const b = el(`<button class="tempo" style="left:${290 + k * 360}px" aria-label="${T.name}">${T.bild}${sternReihe(a[k] || 0)}</button>`); b.onclick = () => go(spiele, i, T); });
  await say('Langsam wie die Schildkröte, oder schnell wie der Gepard?');
}

/* ---------- Karte ---------- */
const bandX = w => 160 + w * 320;
const ORTE = ALL.map(L => { const ls = WORLDS[L.wi].levels, k = ls.indexOf(L), n = ls.length; return [bandX(L.wi) + (k % 2 ? 62 : -62), 780 - k * (n > 4 ? 148 : 182)]; });
function levelBild(L) {
  if (L.bild) return `<span style="font-size:66px;line-height:1.25">${L.bild}</span>`;
  if (L.kind === 'griffe') { const c = [...new Set(L.teach.length ? L.teach : L.list)]; return c.length > 1 ? `<div class="paar">${c.map(x => Art.sign(x)).join('')}</div>` : Art.sign(c[0]); }
  if (L.kind === 'wecken') return Art.head(S[L.teach[0]]);
  return `<div class="paar">${(L.geheim ? L.set.slice(0, L.id === 'e3' ? 2 : 3) : L.set).map(s => Art.head(S[s])).join('')}${L.geheim ? '<b style="font-size:46px;line-height:1.1">?</b>' : ''}</div>`;
}
async function karte() {
  clear(); bg.innerHTML = '';
  const b = el('<div style="position:absolute;inset:0"></div>', bg); WORLDS.forEach((w, i) => { const d = el(`<div class="band" style="left:${i * 20}%"></div>`, b); d.innerHTML = Art.SCENE[w.scene](); const n = d.querySelector('#nachtlage'); if (n) { n.remove(); d.querySelector('#sonne').setAttribute('transform', 'translate(0 150)'); } });
  /* Bänder an die skalierte Bühne anpassen */
  const lay = () => { const r = stage.getBoundingClientRect(); b.style.cssText = `position:absolute;left:${r.left}px;width:${r.width}px;top:0;bottom:0`; }; lay(); karte.lay = lay;
  let akt = ALL.findIndex((L, i) => offen(i) && !best(L.id)); if (akt < 0) akt = ALL.length - 1;
  let d = ''; for (let i = 0; i < ORTE.length - 1; i++) { const [x, y] = ORTE[i], [u, v] = ORTE[i + 1]; if (ALL[i].wi === ALL[i + 1].wi) d += `M${x} ${y}L${u} ${v}`; else d += `M${x} ${y}C${x + 170} ${y} ${u - 150} ${v} ${u} ${v}`; }
  el(`<svg class="weg" viewBox="0 0 1600 900"><path d="${d}" fill="none" stroke="#fff8e6" stroke-width="13" stroke-linecap="round" stroke-dasharray="2 30" opacity=".95"/></svg>`);
  ALL.forEach((L, i) => {
    const o = offen(i), [x, y] = ORTE[i], B = el(`<button class="ort ${o ? '' : 'zuu'} ${i === akt ? 'neu' : ''}" style="left:${x}px;top:${y}px" aria-label="${WORLDS[L.wi].name}, Level ${i + 1}${o ? '' : ', noch zu'}">${o ? levelBild(L) + sternReihe(best(L.id)) : Art.icon('schloss')}</button>`);
    B.dataset.i = i;
    if (o) B.onclick = () => go(spiele, i);
    else { let t; const los = () => { clearTimeout(t); B.classList.remove('haelt'); }; B.onpointerdown = () => { B.classList.add('haelt'); t = setTimeout(() => { save.offen[L.id] = 1; store(); go(karte); }, 3000); }; B.onpointerup = B.onpointerleave = los; B.onclick = () => { say('Das ist noch zu.').catch(() => {}); }; }
  });
  el('<div id="text"></div>').style.top = '20px';
  knopf('stimmen', 26, 24, () => go(stimmen), '', 'Ukulele stimmen'); knopf('zahnrad', 1478, 24, () => go(eltern), '', 'Für Eltern');
  if (!karte.hallo) { karte.hallo = true; await say('Wohin gehen wir heute?'); await wait(500); caption(''); }
}
addEventListener('resize', () => karte.lay && $('.band') && karte.lay());

/* ---------- Start, Stimmen, Eltern ---------- */
function start() {
  clear(); bg.innerHTML = Art.SCENE.wiese(); $('#nachtlage').remove(); $('#sonne').setAttribute('transform', 'translate(0 330)'); ukulele(320, 58);
  const c = [COL.A, COL.G, COL.C, COL.E, COL.A, COL.G];
  el(`<div id="titel" aria-label="UkuZoo">${[...'UkuZoo'].map((l, i) => `<span style="color:${c[i]};transform:rotate(${[-5, 4, -3, 5, -4, 6][i]}deg);-webkit-text-stroke:12px #fff8e6;paint-order:stroke fill">${l}</span>`).join('')}</div>`);
  [[0, 170], [1, 460], [2, 1140], [3, 1430]].forEach(([i, x]) => { const f = figur(i, x, 270, 326); f.onclick = async () => { await audioOn(); hop(f); vib(i); tone(U.OPEN[i]); }; });
  knopf('play', 695, 330, async () => { await audioOn(); go(async () => { try { await micOn(); } catch (e) { return keinMikro(e, () => go(nachMikro)); } nachMikro(); }); }, 'gross los', 'Los geht’s');
}
const nachMikro = () => save.tuned ? go(karte) : go(stimmen);
function keinMikro(e, retry) {
  over.innerHTML = ''; el('<div class="schleier"></div>', over);
  const weg = e && /NotFound|Overconstrained/.test(e.name);
  const z = el(`<div class="zettel"><h2>${weg ? 'Kein Mikrofon gefunden' : 'UkuZoo braucht das Mikrofon'}</h2><p>${weg ? 'Schließ ein Mikrofon an oder schalte es in den Windows-Einstellungen ein.' : 'Klick links neben der Adresse auf das Symbol und erlaube das Mikrofon. Prüf auch, ob Windows dem Browser das Mikrofon erlaubt.'}</p><p>Der Ton bleibt auf diesem Gerät und wird nicht gespeichert.</p><button class="wort">Nochmal versuchen</button></div>`, over);
  z.querySelector('button').onclick = () => { over.innerHTML = ''; retry(); };
}
async function stimmen() {
  await audioOn(); try { await micOn(); } catch (e) { return keinMikro(e, () => go(stimmen)); }
  clear(); bg.innerHTML = Art.SCENE.dschungel(); el('<div id="text">Eine Saite nach der anderen zupfen und drehen, bis der Zeiger im grünen Feld steht.</div>');
  const k = S.map((s, i) => { const d = el(`<div class="stimme" style="left:${70 + i * 385}px"><div class="waage"><i></i></div><p>${s}, ${NAMES[s]}</p></div>`); const f = el(`<div class="figur schlaf" style="width:300px;--f:${COL[s]}"><div class="innen">${Art.animal(s)}</div></div>`, d); d.prepend(f); f.onclick = () => { hop(f); tone(U.OPEN[i], 0, .7, 2.5); }; return { d, f, z: $('i', d), p: $('p', d), ok: 0 }; });
  knopf('haus', 34, 30, () => go(karte), '', 'Zur Karte'); const w = knopf('play', 1130, 748, () => { save.tuned = true; store(); go(karte); }, 'mittel gruen', 'Fertig');
  const spur = stream.getAudioTracks()[0];
  const m = el(`<div id="mikro">${Art.icon('mikro')}<div><div class="balken"><i></i></div><span></span></div></div>`), mb = $('i', m), mt = $('span', m); mt.textContent = spur.label || 'Mikrofon';
  const an = el('<button class="wort" style="position:absolute;left:350px;top:785px">An meine Ukulele anpassen</button>'); an.onclick = () => go(anpassen);
  if (save.shift) { an.style.left = '110px'; const z = el('<button class="wort leise" style="position:absolute;left:580px;top:785px">Normale Stimmung (G C E A)</button>'); z.onclick = () => { setzeShift(0); go(stimmen); }; }
  let c = 0, still = 0; const zuletzt = [0, 0, 0, 0];
  tunerCb = () => {
    if (++c % 6) return; mb.style.width = Math.round(pegel() * 100) + '%';
    still = det.level < 1e-6 ? still + 1 : 0; if (still === 45) { mt.textContent = 'Hier kommt kein Ton an. Wähl über das Zahnrad ein anderes Mikrofon.'; m.classList.add('stumm'); }
    if (ctx.currentTime < deafUntil || det.level < det.noise * 2) return;
    const p = U.pitchOf(det.last(4096), ctx.sampleRate); if (p == null) return;
    let i = 0; U.OPEN.forEach((m, j) => { if (Math.abs(p - m) < Math.abs(p - U.OPEN[i])) i = j; });
    const ct = (p - U.OPEN[i]) * 100, o = k[i]; if (Math.abs(ct) > 450) return; if (++zuletzt[i] < 2) return; zuletzt.forEach((_, j) => { if (j !== i) zuletzt[j] = 0; });
    k.forEach((q, j) => { q.f.classList.toggle('dran', j === i); }); o.z.style.opacity = 1; o.z.style.left = 50 + clamp(ct, -100, 100) * .47 + '%';
    if (Math.abs(ct) < 12) { o.p.textContent = 'Stimmt!'; if (++o.ok === 3) { o.f.classList.remove('schlaf'); hop(o.f); if (k.every(q => q.ok >= 3)) w.classList.add('los'); } }
    else { if (o.ok < 3) o.ok = 0; o.p.textContent = ct < 0 ? 'Höher drehen' : 'Tiefer drehen'; }
  };
}
function setzeShift(x) { save.shift = Math.round(x * 100) / 100; store(); U.setShift(save.shift); bufs = {}; }
/* Das Spiel stellt sich auf die Ukulele ein: jede Saite einmal anhören, gemeinsame Verschiebung übernehmen */
async function anpassen() {
  const alt = save.shift || 0; setzeShift(0); let fertig = false; run.ab.push(() => { if (!fertig) setzeShift(alt); });
  spielfeld('dschungel', 320, 58); det.mode = 'note'; const f = figur(0, 800, 300, 326), ab = [];
  for (let i = 0; i < 4; i++) {
    $('.innen', f).innerHTML = Art.animal(S[i]); f.style.setProperty('--f', COL[S[i]]); f.classList.add('schlaf', 'dran'); f.onclick = null; show(i);
    await say(`Zupf ein paarmal ${ART[i]} Saite, ganz allein.`); const w = []; document.body.dataset.soll = 'lern' + i;
    for (;;) {
      const e = await hear(20000); if (!e) { await say(`Ich höre noch nichts. Zupf ${ART[i]} Saite kräftig, nah am Laptop.`); continue; }
      if (e.strum) continue; vib(i); const d = e.pitch - U.OPEN[i]; if (Math.abs(d) > 4.5) { caption('Das klingt nach einer anderen Saite. Nochmal, bitte.'); continue; }
      w.push(d); caption(`${Math.min(3, w.length)} von 3`); const nah = w.filter(x => Math.abs(x - d) < .35); if (nah.length >= 3) { ab.push(nah.reduce((a, b) => a + b) / nah.length); break; }
    }
    delete document.body.dataset.soll; f.classList.remove('schlaf', 'dran'); hop(f); await wait(700);
  }
  const m = ab.slice().sort((a, b) => a - b), mitte = (m[1] + m[2]) / 2, schief = ab.map((d, i) => [d - mitte, i]).filter(x => Math.abs(x[0]) > .3);
  fertig = true; setzeShift(Math.abs(mitte) < .05 ? 0 : mitte); show(-1);
  await say(schief.length ? `Fast! ${schief.map(([d, i]) => S[i] + (d < 0 ? ' etwas höher' : ' etwas tiefer')).join(', ')} drehen.` : 'Fertig! Das Spiel passt jetzt zu deiner Ukulele.');
  await wait(900); go(stimmen);
}
async function eltern() {
  clear(); bg.innerHTML = Art.SCENE.wiese(); $('#nachtlage').remove(); knopf('haus', 34, 30, () => go(karte), '', 'Zur Karte');
  const z = el(`<div class="zettel" style="top:40px"><h2>Für Eltern</h2>
  <p>Kleb Farbpunkte auf die Ukulele: <b style="color:${Art.DARK.G}">G gelb</b>, <b style="color:${COL.C}">C grün</b>, <b style="color:${COL.E}">E blau</b>, <b style="color:${COL.A}">A rot</b>. Auf dem Bild liegt die Ukulele so, wie dein Kind sie beim Spielen sieht: G oben, A unten.</p>
  <p>Vor dem Spielen stimmen. Gesperrte Level öffnen sich einzeln, wenn du 3 Sekunden auf das Schloss drückst.</p>
  <p>Der Ton wird nur auf diesem Gerät ausgewertet und nicht gespeichert.</p>
  <p><label>Mikrofon <select id="mic"></select></label></p>
  <p><label>Stimme <select id="stimme"></select></label> <label>Tempo <select id="tempo"><option value="1">Normal</option><option value="1.25">Flott</option><option value="1.5">Schnell</option></select></label></p>
  <button class="wort" id="alle"></button><button class="wort leise" id="neu">Sterne löschen</button></div>`);
  const sv = $('#stimme'), st = $('#tempo'), probe = () => { findVoice(); say('Hallo! Zupf die rote Saite!').catch(() => {}); };
  const liste = () => { const v = synth ? synth.getVoices().filter(x => /^de/i.test(x.lang)) : []; sv.innerHTML = v.length ? '' : '<option>Keine deutsche Stimme gefunden</option>'; v.forEach(x => { const o = document.createElement('option'); o.value = x.voiceURI; o.textContent = x.name.replace(/^Microsoft /, ''); sv.append(o); }); findVoice(); if (voice) sv.value = voice.voiceURI; };
  liste(); if (synth) synth.onvoiceschanged = () => sv.isConnected && liste();
  st.value = String(save.tempo || 1.25); st.onchange = () => { save.tempo = +st.value; store(); probe(); }; sv.onchange = () => { save.stimme = sv.value; store(); probe(); };
  const a = $('#alle'), n = $('#neu'), m = $('#mic'), txt = () => { a.textContent = save.alle ? 'Level wieder sperren' : 'Alle Level öffnen'; }; txt();
  a.onclick = () => { save.alle = !save.alle; store(); txt(); };
  n.onclick = () => { if (n.dataset.sure) { save.sterne = {}; save.offen = {}; save.alle = false; store(); go(karte); } else { n.dataset.sure = 1; n.textContent = 'Wirklich alle Sterne löschen?'; } };
  try { const d = (await navigator.mediaDevices.enumerateDevices()).filter(x => x.kind === 'audioinput'); m.innerHTML = '<option value="">Standard</option>'; d.filter(x => x.deviceId && x.deviceId !== 'default').forEach(x => { const o = document.createElement('option'); o.value = x.deviceId; o.textContent = x.label || 'Mikrofon'; m.append(o); }); m.value = save.mic; } catch (e) { m.innerHTML = '<option>Standard</option>'; }
  m.onchange = () => { save.mic = m.value; store(); micOff(); };
}
go(start);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
