/* UkuZoo – alle Bilder (Papier-Scherenschnitt), als SVG gezeichnet */
(function () {
'use strict';
const COL = { G: '#F7B52C', C: '#3FA65A', E: '#3E7FD8', A: '#E5483F' };
const DARK = { G: '#C9821A', C: '#277A3F', E: '#2A5CA6', A: '#AE2C2A' };
const NAMES = { G: 'Giraffe', C: 'Chamäleon', E: 'Elefant', A: 'Affe' };

const eye = (x, y, r) => `<g class="auf"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="pup" cx="${x + r * .15}" cy="${y + r * .1}" r="${r * .58}" fill="#2a1d3a"/><circle cx="${x + r * .38}" cy="${y - r * .22}" r="${r * .2}" fill="#fff"/></g><path class="zu" d="M${x - r} ${y} q${r} ${r * .95} ${r * 2} 0" fill="none" stroke="#2a1d3a" stroke-width="${r * .34}" stroke-linecap="round"/>`;

const ANIMAL = {
G: `<g class="body">
  <path d="M96 236 C70 236 58 262 64 286" fill="none" stroke="${DARK.G}" stroke-width="8" stroke-linecap="round"/><circle cx="64" cy="290" r="10" fill="#7a4a1c"/>
  <path d="M104 232 h24 v82 h-24z M184 232 h24 v82 h-24z" fill="${DARK.G}"/>
  <path d="M124 236 h26 v80 h-26z M206 236 h26 v80 h-26z" fill="${COL.G}"/><path d="M124 304h26v14h-26zM206 304h26v14h-26z" fill="#7a4a1c"/>
  <path d="M92 226 C92 190 130 184 164 186 L176 90 h44 L238 214 C246 262 214 266 166 266 C112 266 92 258 92 226z" fill="${COL.G}"/>
  <g fill="${DARK.G}"><path d="M112 214l20-12 16 14-8 20-22 2z"/><path d="M160 212l22-6 10 18-14 16-18-8z"/><path d="M202 206l20 2 6 20-18 10-12-14z"/><path d="M182 150l18-8 14 12-6 18-22 0z"/><path d="M186 112l12-6 12 10-8 14-14-2z"/><path d="M146 244l16-4 8 14-20 6z"/></g></g>
  <g class="kopf"><path d="M176 34 l4 -24 M212 32 l4 -24" stroke="${DARK.G}" stroke-width="9" stroke-linecap="round"/><circle cx="180" cy="9" r="9" fill="#7a4a1c"/><circle cx="216" cy="8" r="9" fill="#7a4a1c"/>
  <path d="M160 48 C134 34 122 46 128 60 C138 72 154 68 164 62z" fill="${COL.G}"/><path d="M154 54c-10-6-16-2-14 4 6 4 12 2 16 0z" fill="#f59a8b"/>
  <path d="M158 62 C156 32 178 24 198 26 C226 28 234 48 238 66 C262 68 272 82 266 100 C258 118 226 120 204 114 C176 108 160 90 158 62z" fill="${COL.G}"/>
  <path d="M222 74 C246 66 268 76 266 96 C262 116 228 118 214 108 C206 98 208 80 222 74z" fill="#FBE0A0"/><circle cx="240" cy="84" r="3.6" fill="#7a4a1c"/><circle cx="254" cy="85" r="3.6" fill="#7a4a1c"/>
  <path class="mund" d="M226 99 q14 10 28 0" fill="none" stroke="#7a4a1c" stroke-width="5" stroke-linecap="round"/><circle cx="182" cy="88" r="9" fill="#f59a8b" opacity=".8"/>${eye(200, 60, 14)}</g>`,
C: `<g class="body"><path d="M10 300 C90 288 210 290 292 304" stroke="#7a5230" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M250 300 l24 -20" stroke="#7a5230" stroke-width="10" stroke-linecap="round"/>
  <path d="M84 224 C30 214 14 256 40 276 C64 290 84 262 64 250 C54 246 48 256 54 262" fill="none" stroke="${DARK.C}" stroke-width="18" stroke-linecap="round"/>
  <path d="M112 236 l-10 52 M196 236 l14 54" stroke="${DARK.C}" stroke-width="20" stroke-linecap="round"/>
  <path d="M70 230 C72 170 116 138 160 142 C206 146 230 180 226 226 C222 258 190 262 150 262 C110 262 72 262 70 230z" fill="${COL.C}"/>
  <path d="M76 200l-4-20 18 4 0-20 18 6 4-20 18 10 8-18 14 14 12-14 10 18z" fill="#F2C53D"/>
  <path d="M88 234 C104 214 128 214 140 238 C156 214 182 214 196 236" fill="none" stroke="#8FD07F" stroke-width="12" stroke-linecap="round"/>
  <path d="M136 246 l-8 44 M176 246 l10 46" stroke="${COL.C}" stroke-width="20" stroke-linecap="round"/><path d="M116 292h26M174 294h28" stroke="${DARK.C}" stroke-width="12" stroke-linecap="round"/></g>
  <g class="kopf"><path d="M160 116 C164 60 210 50 236 86 C262 96 292 122 284 146 C274 172 220 178 190 172 C166 166 156 144 160 116z" fill="${COL.C}"/>
  <path d="M160 116 C156 80 174 52 206 54 C186 66 178 88 180 112z" fill="#F2C53D"/>
  <path class="mund" d="M206 150 C232 160 258 154 280 138" fill="none" stroke="#1d5a2e" stroke-width="6" stroke-linecap="round"/>
  <circle cx="222" cy="112" r="28" fill="${DARK.C}"/><circle cx="222" cy="112" r="22" fill="#8FD07F"/>${eye(224, 112, 15)}<circle cx="194" cy="146" r="9" fill="#f59a8b" opacity=".75"/></g>`,
E: `<g class="body"><path d="M50 214 C30 220 26 244 34 262" fill="none" stroke="${DARK.E}" stroke-width="8" stroke-linecap="round"/>
  <path d="M70 240 h40 v76 h-40z M160 240 h40 v76 h-40z" fill="${DARK.E}"/>
  <path d="M46 214 C46 154 96 132 146 134 C204 136 230 176 224 226 C222 270 190 274 138 274 C78 274 46 266 46 214z" fill="${COL.E}"/>
  <path d="M94 250 h42 v66 h-42z M182 246 h42 v70 h-42z" fill="${COL.E}"/><path d="M98 310h8M112 310h8M126 310h6M186 310h8M200 310h8M214 310h6" stroke="#CFE2FA" stroke-width="7" stroke-linecap="round"/></g>
  <g class="kopf"><path class="ruessel" d="M240 150 C272 170 262 214 254 232 C250 250 268 258 282 246" fill="none" stroke="${COL.E}" stroke-width="30" stroke-linecap="round"/>
  <path d="M250 188h22M250 206h20" stroke="${DARK.E}" stroke-width="5" stroke-linecap="round"/>
  <path d="M146 120 C146 68 188 48 222 58 C262 70 272 112 262 150 C252 182 214 192 184 180 C158 170 146 150 146 120z" fill="${COL.E}"/>
  <path class="ohr" d="M176 78 C130 36 74 62 74 118 C74 168 116 192 150 172 C178 156 186 110 176 78z" fill="${DARK.E}"/><path class="ohr" d="M164 92 C130 64 92 82 94 122 C96 156 124 170 146 156 C164 142 170 116 164 92z" fill="#8DB9F2"/>
  <path d="M226 168 q18 10 24 -2 l4 18 q-20 8 -28 -16z" fill="#fff"/><path class="mund" d="M200 166 q12 12 26 6" fill="none" stroke="#1d3f77" stroke-width="5" stroke-linecap="round"/><circle cx="196" cy="146" r="10" fill="#f59a8b" opacity=".8"/>${eye(222, 112, 15)}</g>`,
A: `<g class="body"><path d="M92 270 C30 280 14 220 42 194 C62 178 82 198 66 212" fill="none" stroke="${DARK.A}" stroke-width="14" stroke-linecap="round"/>
  <path class="arm" d="M104 196 C70 200 60 232 70 252" fill="none" stroke="${DARK.A}" stroke-width="24" stroke-linecap="round"/><path class="arm r" d="M198 196 C234 200 242 232 232 252" fill="none" stroke="${DARK.A}" stroke-width="24" stroke-linecap="round"/><circle cx="70" cy="256" r="14" fill="#FBCFA4"/><circle cx="232" cy="256" r="14" fill="#FBCFA4"/>
  <path d="M94 236 C92 184 120 168 150 168 C182 168 210 184 208 236 C206 288 186 300 150 300 C116 300 96 288 94 236z" fill="${COL.A}"/><ellipse cx="151" cy="242" rx="36" ry="42" fill="#FBCFA4"/>
  <path d="M108 304 h34 M160 304 h34" stroke="#FBCFA4" stroke-width="22" stroke-linecap="round"/></g>
  <g class="kopf"><circle cx="78" cy="106" r="28" fill="${DARK.A}"/><circle cx="78" cy="106" r="16" fill="#FBCFA4"/><circle cx="224" cy="106" r="28" fill="${DARK.A}"/><circle cx="224" cy="106" r="16" fill="#FBCFA4"/>
  <path d="M140 34 C138 14 152 10 158 20 C166 10 176 20 166 34z" fill="${COL.A}"/><ellipse cx="151" cy="102" rx="70" ry="72" fill="${COL.A}"/>
  <path d="M151 74 C136 48 94 58 98 96 C84 128 112 160 151 160 C190 160 218 128 204 96 C208 58 166 48 151 74z" fill="#FBCFA4"/>
  ${eye(126, 94, 14)}${eye(176, 94, 14)}<path d="M145 114h2M156 114h2" stroke="#8c4a36" stroke-width="5" stroke-linecap="round"/><path class="mund" d="M124 130 q27 24 54 0" fill="none" stroke="#8c2a26" stroke-width="6" stroke-linecap="round"/><circle cx="106" cy="122" r="9" fill="#f58a78" opacity=".75"/><circle cx="196" cy="122" r="9" fill="#f58a78" opacity=".75"/></g>`
};
const HEAD = { G: '122 -4 152 128', C: '148 42 148 142', E: '64 38 226 226', A: '44 4 214 164' };
const animal = (k, cls) => `<svg class="tier ${cls || ''}" viewBox="0 -10 300 335" aria-hidden="true">${ANIMAL[k]}</svg>`;
const head = (k, cls) => `<svg class="kopfbild ${cls || ''}" viewBox="${HEAD[k]}" aria-hidden="true">${ANIMAL[k].slice(ANIMAL[k].indexOf('<g class="kopf">'))}</svg>`;
const headIn = (k, x, y, s) => `<svg class="kopfbild" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" viewBox="${HEAD[k]}">${ANIMAL[k].slice(ANIMAL[k].indexOf('<g class="kopf">'))}</svg>`;

/* Zeichen für die Griffe: auch ohne Lesen erkennbar */
const SIGN = {
  C: ['#FFD23F', '<path d="M50 6 L62 37 L95 39 L69 60 L78 92 L50 74 L22 92 L31 60 L5 39 L38 37z"/>', 'Stern'],
  Am: ['#A9B8FF', '<path d="M64 6 C28 10 8 38 16 66 C24 92 58 102 84 80 C58 80 40 62 42 40 C44 24 52 12 64 6z"/>', 'Mond'],
  C7: ['#FF8A3D', '<path d="M60 4 L18 56 H46 L36 96 L84 38 H54z"/>', 'Blitz'],
  F: ['#FF7FB6', '<circle cx="50" cy="22" r="19"/><circle cx="77" cy="42" r="19"/><circle cx="67" cy="74" r="19"/><circle cx="33" cy="74" r="19"/><circle cx="23" cy="42" r="19"/><circle cx="50" cy="51" r="15" fill="#FFE27A"/>', 'Blumen'],
  G7: ['#5AD1C0', '<path d="M8 28 L30 50 L50 14 L70 50 L92 28 L84 84 H16z"/><circle cx="50" cy="66" r="7" fill="#fff"/>', 'Kronen']
};
const sign = (c, cls) => `<svg class="zeichen ${cls || ''}" viewBox="0 0 100 100" fill="${SIGN[c][0]}" aria-hidden="true">${SIGN[c][1]}</svg>`;

/* Hintergründe */
const hill = (d, f) => `<path d="${d}" fill="${f}" class="lage"/>`;
const tree = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})" class="lage"><path d="M-9 0 L-6 -90 H6 L9 0z" fill="#6b4430"/><path d="M-70 -80 C-90 -130 -40 -160 -20 -150 C-10 -190 50 -185 50 -150 C90 -150 90 -90 60 -78 C20 -66 -40 -66 -70 -80z" fill="${a}"/><path d="M-40 -96 C-40 -126 0 -140 20 -120 C44 -124 54 -100 40 -92z" fill="${b}"/></g>`;
const fir = (x, y, s, c) => `<path class="lage" transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 -170 L34 -110 H18 L50 -56 H26 L64 0 H-64 L-26 -56 H-50 L-18 -110 H-34z"/>`;
const stars = (n, seed, h) => { let s = '', r = seed; const R = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) s += `<circle cx="${R() * 1600 | 0}" cy="${R() * h | 0}" r="${(1 + R() * 3).toFixed(1)}" fill="#fff" opacity="${(.4 + R() * .6).toFixed(2)}"/>`; return s; };
const wrap = s => `<svg class="szene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
  <linearGradient id="nacht" x2="0" y2="1"><stop offset="0" stop-color="#1F2358"/><stop offset="1" stop-color="#4A4C97"/></linearGradient>
  <linearGradient id="tag" x2="0" y2="1"><stop offset="0" stop-color="#58B8E8"/><stop offset=".7" stop-color="#FFE3A6"/></linearGradient>
  <linearGradient id="dschungel" x2="0" y2="1"><stop offset="0" stop-color="#1E7F86"/><stop offset="1" stop-color="#A5DFB0"/></linearGradient>
  <linearGradient id="berg" x2="0" y2="1"><stop offset="0" stop-color="#5B3B8C"/><stop offset="1" stop-color="#F29AA5"/></linearGradient>
  <linearGradient id="lager" x2="0" y2="1"><stop offset="0" stop-color="#141B45"/><stop offset="1" stop-color="#7A3F6D"/></linearGradient>
  <linearGradient id="buehne" x2="0" y2="1"><stop offset="0" stop-color="#2A0F52"/><stop offset="1" stop-color="#8E2A86"/></linearGradient>
  <radialGradient id="glut"><stop offset="0" stop-color="#FFB347" stop-opacity=".85"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient></defs>${s}</svg>`;
const flower = (x, y, c, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M0 0v34" stroke="#2f7a3c" stroke-width="5"/>${[0, 72, 144, 216, 288].map(a => `<ellipse rx="8" ry="13" cy="-13" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="8" fill="#FFE27A"/></g>`;

const SCENE = {
wiese: () => wrap(`<rect width="1600" height="900" fill="url(#tag)"/>
  <g id="sonne"><circle cx="800" cy="0" r="150" fill="#FFF0B0" opacity=".5"/><circle cx="800" cy="0" r="104" fill="#FFCB3D"/></g>
  <g fill="#fff" class="lage wolke"><path d="M150 210c0-34 40-46 62-26 16-40 82-34 86 6 40-6 54 40 20 48H176c-20 0-28-14-26-28z"/><path d="M1220 150c0-28 34-38 52-22 14-34 70-28 72 6 34-4 46 34 18 40h-120c-16 0-24-12-22-24z"/></g>
  ${hill('M0 430 C240 320 460 400 700 380 C980 350 1240 290 1600 400 V900 H0z', '#8CCB7A')}${tree(180, 470, 1.25, '#3F9A5B', '#62B873')}${tree(1440, 450, 1.4, '#3F9A5B', '#62B873')}
  ${hill('M0 520 C320 440 620 520 900 490 C1200 460 1380 500 1600 470 V900 H0z', '#63B05F')}
  ${flower(90, 540, '#FF7FB6')}${flower(1510, 520, '#fff')}${flower(1330, 555, '#FF8A6B', .8)}${flower(330, 560, '#fff', .8)}
  <g id="nachtlage"><rect width="1600" height="900" fill="#1B1F55" opacity=".8"/>${stars(60, 11, 330)}<path d="M1290 70a64 64 0 1 0 60 92 52 52 0 0 1 -60 -92z" fill="#FFF3C4"/></g>`),
dschungel: () => wrap(`<rect width="1600" height="900" fill="url(#dschungel)"/>
  ${hill('M0 300 C160 240 300 330 460 260 C700 180 900 320 1100 250 C1320 190 1460 270 1600 230 V900 H0z', '#5DB690')}
  ${tree(120, 470, 1.9, '#1F6B4C', '#2E8A5E')}${tree(1480, 480, 2.1, '#1F6B4C', '#2E8A5E')}${tree(400, 420, 1.1, '#2C8560', '#46A578')}${tree(1200, 410, 1.2, '#2C8560', '#46A578')}
  ${hill('M0 440 C300 400 560 460 820 430 C1100 400 1360 450 1600 420 V900 H0z', '#3E9C62')}
  <path d="M0 540 C300 520 560 556 820 540 C1100 524 1360 556 1600 536 V900 H0z" fill="#3AA7C9" class="lage"/><g stroke="#8FDCEB" stroke-width="6" stroke-linecap="round"><path d="M120 640h90M420 610h60M980 650h110M1330 615h80"/></g>
  <g fill="none" stroke="#1F6B4C" stroke-width="12" stroke-linecap="round" class="lage"><path d="M0 60 C200 190 380 150 520 -10"/><path d="M1080 -10 C1200 150 1420 180 1600 40"/></g>
  <g fill="#2E8A5E" class="lage">${[[120, 116], [250, 146], [380, 104], [1210, 112], [1340, 136], [1470, 108]].map(p => `<path transform="translate(${p})" d="M0 0 C-22 20 -18 52 0 70 C18 52 22 20 0 0z"/>`).join('')}</g>`),
berge: () => wrap(`<rect width="1600" height="900" fill="url(#berg)"/>${stars(30, 5, 240)}<circle cx="1240" cy="190" r="80" fill="#FFD9A0"/>
  ${hill('M0 420 L200 170 L330 330 L520 90 L760 400 L960 200 L1130 380 L1340 130 L1600 400 V900 H0z', '#8A5BA8')}<g fill="#F6E4F2"><path d="M200 170l-46 58 30-6 20 22 22-20 24 10z"/><path d="M520 90l-60 76 38-8 26 26 28-24 34 14z"/><path d="M960 200l-40 46 30-2 18 18 22-16 18 4z"/><path d="M1340 130l-52 66 34-6 24 24 26-20 32 10z"/></g>
  ${hill('M0 500 C200 400 420 480 640 440 C900 400 1200 480 1600 410 V900 H0z', '#6A3F86')}${fir(90, 530, 1, '#3D2763')}${fir(210, 540, .75, '#4A3075')}${fir(1500, 510, 1.1, '#3D2763')}${fir(1390, 520, .8, '#4A3075')}
  ${hill('M0 560 C400 500 800 560 1200 520 C1400 505 1500 530 1600 520 V900 H0z', '#4E2F70')}`),
lager: () => wrap(`<rect width="1600" height="900" fill="url(#lager)"/>${stars(90, 23, 380)}<path d="M260 60a70 70 0 1 0 66 100 56 56 0 0 1 -66 -100z" fill="#FFF3C4"/>
  ${hill('M0 420 C260 340 520 430 800 380 C1080 330 1320 420 1600 360 V900 H0z', '#33315F')}
  ${[60, 170, 270, 1330, 1440, 1550].map((x, i) => fir(x, 500 + i % 2 * 20, 1.3 + (i % 3) * .2, i % 2 ? '#1E2A4B' : '#27365B')).join('')}
  <path class="lage" d="M1010 500 L1130 310 L1250 500z" fill="#E77A4C"/><path d="M1130 310 L1100 500 H1160z" fill="#7A2F3F"/>
  ${hill('M0 500 C400 460 1000 480 1600 480 V900 H0z', '#3E3A4F')}<circle cx="800" cy="450" r="330" fill="url(#glut)"/>
  <g class="lage"><path d="M730 506 L880 470 M720 470 L872 508" stroke="#6b4430" stroke-width="24" stroke-linecap="round"/><path class="flamme" d="M800 330 C850 390 872 420 850 462 C836 488 764 488 750 462 C732 424 776 400 800 330z" fill="#FF7A2F"/><path class="flamme b" d="M802 390 C830 424 838 440 826 462 C816 478 784 478 776 462 C766 440 792 424 802 390z" fill="#FFD23F"/></g>`),
buehne: () => wrap(`<rect width="1600" height="900" fill="url(#buehne)"/>${stars(70, 31, 420)}
  <g class="strahl" opacity=".22"><path d="M200 -20 L-60 600 H340z" fill="#FFD23F"/><path d="M620 -20 L460 600 H860z" fill="#5AD1C0"/><path d="M1000 -20 L760 600 H1180z" fill="#FF7FB6"/><path d="M1400 -20 L1260 600 H1700z" fill="#FFD23F"/></g>
  <path class="lage" d="M0 0 H1600 V56 C1500 120 1400 120 1300 56 C1200 120 1100 120 1000 56 C900 120 700 120 600 56 C500 120 400 120 300 56 C200 120 100 120 0 56z" fill="#C32F55"/>
  <path class="lage" d="M0 0 H130 C150 300 90 420 60 600 H0z" fill="#A32349"/><path class="lage" d="M1600 0 H1470 C1450 300 1510 420 1540 600 H1600z" fill="#A32349"/>`)
};

/* Die Ukulele aus Sicht des Kindes: Kopf links, Schallloch rechts, G-Saite oben */
const X0 = 60, NUT = 170, FR = [170, 345, 510, 665, 810], HOLE = 1220, X1 = 1530;
function uke(h, sp) {
  const cy = h / 2, y = i => cy + (i - 1.5) * sp, half = 1.5 * sp + sp * .62;
  let s = `<svg class="uke" viewBox="0 0 1600 ${h}" style="height:${h}px">
  <path class="lage" d="M${FR[4] + 60} ${h + 200} C${FR[4] + 40} ${cy + half + 60} ${FR[4] + 60} ${cy + half} ${FR[4] + 130} ${cy + half - 10} V${cy - half + 10} C${FR[4] + 80} ${cy - half} ${FR[4] + 90} ${cy - half - 40} 1010 ${-20} H1700 V${h + 200}z" fill="#D9924A"/>
  <path d="M1010 -20 H1700 V${h + 200} H1040z" fill="#E3A35C" opacity=".55"/>
  <circle cx="${HOLE}" cy="${cy}" r="${half + 22}" fill="#F6D9A8"/><circle cx="${HOLE}" cy="${cy}" r="${half + 10}" fill="#7B3F25"/><circle cx="${HOLE}" cy="${cy}" r="${half}" fill="#3B1D1A"/>
  <path class="lage" d="M20 ${cy - half - 24} L${NUT} ${cy - half} H${FR[4] + 150} V${cy + half} H${NUT} L20 ${cy + half + 24}z" fill="#8A4B2B"/>
  <rect x="${NUT}" y="${cy - half}" width="${FR[4] + 150 - NUT}" height="${half * 2}" fill="#5B2E22"/><rect x="${NUT - 8}" y="${cy - half}" width="14" height="${half * 2}" rx="4" fill="#FFF1D6"/>`;
  for (let i = 1; i < 5; i++) s += `<rect x="${FR[i] - 4}" y="${cy - half}" width="8" height="${half * 2}" fill="#D8C9B0"/>`;
  s += `<rect x="${X1 - 10}" y="${cy - half}" width="26" height="${half * 2}" rx="8" fill="#5B2E22"/>`;
  'GCEA'.split('').forEach((k, i) => { s += `<line x1="${X0}" x2="${X1}" y1="${y(i) + 5}" y2="${y(i) + 5}" stroke="#000" opacity=".28" stroke-width="8"/><path class="saite" id="s${i}" d="M${X0} ${y(i)} H${X1}" fill="none" stroke="${COL[k]}" stroke-width="8" stroke-linecap="round"/>`; });
  s += '<g id="punkte"></g><g id="noten"></g>';
  'GCEA'.split('').forEach((k, i) => { s += headIn(k, X0 + 6, y(i), Math.min(74, sp * 1.05)); });
  return { svg: s + `<g id="hand" visibility="hidden">${HAND}</g></svg>`, y, half, cy };
}
const HAND = `<g class="lage"><path d="M-6 -4 C-14 -12 -2 -26 8 -16 L46 24 L70 6 C84 -2 98 10 90 22 C118 14 140 34 138 64 C136 100 104 118 76 108 C54 100 46 82 34 66z" fill="#FBD9B5"/><path d="M62 48 C74 40 84 34 92 22 M74 66 C88 58 100 52 112 44" fill="none" stroke="#D9A47C" stroke-width="5" stroke-linecap="round"/></g>`;
const ICON = {
  haus: '<path d="M12 52 L50 16 L88 52 H76 V86 H58 V62 H42 V86 H24 V52z"/>',
  play: '<path d="M30 16 C24 12 20 16 20 22 V78 C20 84 24 88 30 84 L82 55 C87 52 87 48 82 45z"/>',
  laut: '<path d="M12 38 H30 L54 18 V82 L30 62 H12z"/><path d="M66 34 Q80 50 66 66 M76 22 Q100 50 76 78" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
  nochmal: '<path d="M78 50 A29 29 0 1 1 68 28" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/><path d="M58 8 L88 26 L60 44z"/>',
  weiter: '<path d="M14 20 L48 50 L14 80z M50 20 L84 50 L50 80z"/>',
  zahnrad: '<path fill-rule="evenodd" d="M42 8h16l3 13 9 4 12-7 11 11-7 12 4 9 13 3v14l-13 3-4 9 7 12-11 11-12-7-9 4-3 13H42l-3-13-9-4-12 7L7 88l7-12-4-9-3-3V50l3-3 4-9-7-12 11-11 12 7 9-4z M50 36a15 15 0 1 0 0 30 15 15 0 0 0 0-30z"/>',
  stimmen: '<path d="M30 8 V44 C30 58 44 60 44 60 V92 H56 V60 C56 60 70 58 70 44 V8 H58 V44 C58 50 42 50 42 44 V8z"/>',
  schloss: '<path fill-rule="evenodd" d="M26 44 V32 C26 0 74 0 74 32 V44 H82 V90 H18 V44z M38 44 H62 V32 C62 16 38 16 38 32z"/>',
  ohr: '<path d="M30 40 C28 14 74 10 76 40 C77 60 58 62 56 76 C54 92 34 92 34 76" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><path d="M42 42 C42 30 62 30 62 42 C62 50 52 50 52 58" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
  stern: '<path d="M50 6 L62 37 L95 39 L69 60 L78 92 L50 74 L22 92 L31 60 L5 39 L38 37z"/>',
  mikro: '<rect x="36" y="8" width="28" height="50" rx="14"/><path d="M22 44 C22 82 78 82 78 44 M50 74 V92 M34 92 H66" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>'
};
const icon = (n, c) => `<svg class="ic ${c || ''}" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${ICON[n]}</svg>`;
window.Art = { COL, DARK, NAMES, animal, head, headIn, sign, SIGN, SCENE, uke, icon, FR, X0, X1, HOLE, ANIMAL, wrap, stars };
})();
