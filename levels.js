/* UkuZoo – Welten, Level und Lieder. Neue Level hier eintragen. */
(function () {
'use strict';
/* Lieder: pro Anschlag [Griff, Melodie als [Ton, Schläge], Text]. Alle Melodien sind gemeinfrei. */
const jakob = [
  ['C', [[60, 1], [62, 1], [64, 1], [60, 1]], 'Bruder Jakob,'], ['C', [[60, 1], [62, 1], [64, 1], [60, 1]], 'Bruder Jakob,'],
  ['C', [[64, 1], [65, 1], [67, 2]], 'schläfst du noch?'], ['C', [[64, 1], [65, 1], [67, 2]], 'Schläfst du noch?'],
  ['C', [[67, .5], [69, .5], [67, .5], [65, .5], [64, 1], [60, 1]], 'Hörst du nicht die Glocken?'], ['C', [[67, .5], [69, .5], [67, .5], [65, .5], [64, 1], [60, 1]], 'Hörst du nicht die Glocken?'],
  ['C', [[60, 1], [55, 1], [60, 2]], 'Ding, dang, dong!'], ['C', [[60, 1], [55, 1], [60, 2]], 'Ding, dang, dong!']];
const summA = [['F', [[72, 1], [70, 1], [69, 2]], 'Summ, summ, summ!'], ['C7', [[67, 1], [69, 1], [70, 1], [67, 1]], 'Bienchen, summ her-'], ['F', [[65, 3]], '-um!']];
const summ = [...summA,
  ['F', [[69, 1], [70, 1], [72, 1], [69, 1]], 'Ei, wir tun dir'], ['C7', [[67, 1], [69, 1], [70, 1], [67, 1]], 'nichts zuleide,'],
  ['F', [[69, 1], [70, 1], [72, 1], [69, 1]], 'flieg nur aus in'], ['C7', [[67, 1], [69, 1], [70, 1], [67, 1]], 'Wald und Heide.'], ...summA];
const hans = [
  ['F', [[72, 1], [69, 1], [69, 2]], 'Hänschen klein'], ['C7', [[70, 1], [67, 1], [67, 2]], 'ging allein'],
  ['F', [[65, 1], [67, 1], [69, 1], [70, 1]], 'in die weite'], ['F', [[72, 1], [72, 1], [72, 2]], 'Welt hinein.'],
  ['F', [[72, 1], [69, 1], [69, 2]], 'Stock und Hut'], ['C7', [[70, 1], [67, 1], [67, 2]], 'stehn ihm gut,'],
  ['F', [[65, 1], [69, 1], [72, 1], [72, 1]], 'ist gar wohlge-'], ['F', [[65, 3]], '-mut.']];
const enten = [
  ['C', [[60, 1], [62, 1], [64, 1], [65, 1]], 'Alle meine'], ['C', [[67, 2], [67, 2]], 'Entchen'],
  ['F', [[69, 1], [69, 1], [69, 1], [69, 1]], 'schwimmen auf dem'], ['C', [[67, 4]], 'See,'],
  ['F', [[69, 1], [69, 1], [69, 1], [69, 1]], 'schwimmen auf dem'], ['C', [[67, 4]], 'See,'],
  ['G7', [[65, 1], [65, 1], [65, 1], [65, 1]], 'Köpfchen in das'], ['C', [[64, 2], [64, 2]], 'Wasser,'],
  ['G7', [[62, 1], [62, 1], [62, 1], [62, 1]], 'Schwänzchen in die'], ['C', [[60, 4]], 'Höh.']];

/* Takt-Level: [Schlag, Saite 0–3, Bund] oder [Schlag, Griff] */
const G = 0, C = 1, E = 2, A = 3;
const seq = (step, arr) => arr.map((n, i) => n == null ? null : typeof n === 'string' ? [i * step, n] : [i * step, n, 0]).filter(Boolean);
/* Melodie: Ton → Saite und Bund */
const POS = { 60: [C, 0], 62: [C, 2], 64: [E, 0], 65: [E, 1], 67: [G, 0], 69: [A, 0], 71: [A, 2], 72: [A, 3] };
const mel = (arr, at) => { let b = at || 0; return arr.map(([m, d]) => { const r = [b, ...POS[m]]; b += d; return r; }); };
const hansC = [[67, 1], [64, 1], [64, 2], [65, 1], [62, 1], [62, 2], [60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [67, 1], [67, 2],
  [67, 1], [64, 1], [64, 2], [65, 1], [62, 1], [62, 2], [60, 1], [64, 1], [67, 1], [67, 1], [60, 4]];
const freude = [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, .5], [62, 2],
  [64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [62, 1.5], [60, .5], [60, 2]];

window.WORLDS = [
  { scene: 'wiese', name: 'Aufwachen', levels: [
    { id: 'w1', kind: 'wecken', set: [A], teach: [A], n: 6 },
    { id: 'w2', kind: 'wecken', set: [G, A], teach: [G], n: 8 },
    { id: 'w3', kind: 'wecken', set: [G, C, A], teach: [C], n: 9 },
    { id: 'w4', kind: 'wecken', set: [G, C, E, A], teach: [E], n: 12 }] },
  { scene: 'dschungel', name: 'Nachspielen', levels: [
    { id: 'e1', kind: 'echo', set: [G, A], lens: [2, 2, 2, 3] },
    { id: 'e2', kind: 'echo', set: [G, C, E, A], lens: [2, 3, 3, 3, 4] },
    { id: 'e3', kind: 'echo', set: [G, C, E, A], lens: [2, 2, 3, 3, 3], geheim: true },
    { id: 'e4', kind: 'echo', set: [G, C, E, A], lens: [3, 3, 4, 4, 5], geheim: true }] },
  { scene: 'berge', name: 'Zaubergriffe', levels: [
    { id: 'g1', kind: 'griffe', teach: ['C'], list: ['C', 'C', 'C', 'C', 'C'] },
    { id: 'g2', kind: 'griffe', teach: ['Am'], list: ['Am', 'Am', 'Am', 'Am', 'Am'] },
    { id: 'g3', kind: 'griffe', teach: [], list: ['C', 'C', 'Am', 'Am', 'C', 'Am', 'C', 'Am'] },
    { id: 'g4', kind: 'griffe', teach: ['C7'], list: ['C7', 'C7', 'C7', 'C', 'C7', 'Am', 'C7'] },
    { id: 'g5', kind: 'griffe', teach: ['F'], list: ['F', 'F', 'F', 'C7', 'F', 'C7', 'F', 'C7'] }] },
  { scene: 'lager', name: 'Lagerfeuer-Lieder', levels: [
    { id: 'l1', kind: 'lied', teach: [], song: jakob, bild: '🔔', name: 'Bruder Jakob' },
    { id: 'l2', kind: 'lied', teach: [], song: summ, bild: '🐝', name: 'Summ, summ, summ' },
    { id: 'l3', kind: 'lied', teach: [], song: hans, bild: '🎒', name: 'Hänschen klein' },
    { id: 'l4', kind: 'lied', teach: ['G7'], song: enten, bild: '🦆', name: 'Alle meine Entchen' }] },
  { scene: 'buehne', name: 'Sternenbühne', levels: [
    { id: 't1', kind: 'takt', bpm: 66, bild: '🥁', notes: seq(2, [A, A, G, G, A, G, A, G, C, C, A, A, C, G, A, A]) },
    { id: 't2', kind: 'takt', bpm: 80, bild: '🎶', notes: seq(1, [G, C, E, A, null, A, E, C, G, null, C, C, E, E, A, A, null, G, A, G, A, null, G, C, E, A, G, C, E, A]) },
    { id: 't3', kind: 'takt', bpm: 72, bild: '🎸', notes: seq(2, ['C', 'C', 'Am', 'Am', 'F', 'F', 'C7', 'C7', 'F', 'C7', 'F', 'C7', 'C', 'Am', 'F', 'C']) },
    { id: 't4', kind: 'takt', bpm: 84, bild: '🎒', notes: mel(hansC) },
    { id: 't5', kind: 'takt', bpm: 96, bild: '👑', notes: [...mel(freude), [34, 'C'], [36, 'Am'], [38, 'F'], [40, 'G7'], [42, 'C']] }] }
];
window.TEMPI = [{ k: 0, bild: '🐢', name: 'Langsam', f: .75, win: .34, look: 3.6 }, { k: 1, bild: '🐇', name: 'Mittel', f: 1, win: .26, look: 2.7 }, { k: 2, bild: '🐆', name: 'Schnell', f: 1.35, win: .19, look: 2 }];
})();
