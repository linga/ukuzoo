# UkuZoo

Ukulele lernen mit Tieren, für Kinder ab 4 Jahren. Ein Spiel von Humpert Games.

**Spielen:** https://linga.github.io/ukuzoo/ (Edge oder Chrome, Mikrofon erlauben)

## So funktioniert es
Jede Saite hat ein Tier und eine Farbe: **G** Giraffe (gelb), **C** Chamäleon (grün), **E** Elefant (blau), **A** Affe (rot). Das Kind zupft auf der echten Ukulele, das Spiel hört über das Mikrofon zu. Lesen ist nicht nötig, das Spiel spricht. Wenn das Ohr oben rechts grün ist, hört es zu.

| Welt | Was gelernt wird |
|---|---|
| 1 Aufwachen | leere Saiten einzeln zupfen, ohne Zeitdruck |
| 2 Nachspielen | Tonfolgen, erst sichtbar, dann aus dem Kopf |
| 3 Zaubergriffe | C, Am, C7, F |
| 4 Lagerfeuer-Lieder | Bruder Jakob, Summ summ summ, Hänschen klein, Alle meine Entchen (mit G7) |
| 5 Sternenbühne | im Takt spielen, in drei Geschwindigkeiten |

## Vor dem Spielen
1. Ukulele auf G C E A stimmen (Stimmgabel oben links auf der Karte). Dort zeigt ein Balken, ob das Mikrofon etwas hört. „An meine Ukulele anpassen“ stellt das Spiel auf ein höher oder tiefer gestimmtes Instrument ein.
2. Am besten Farbpunkte in den vier Farben neben die Saiten kleben.
3. Gesperrte Level öffnen: 3 Sekunden auf das Schloss drücken, oder alle über das Zahnrad.

## Dateien
| Datei | Inhalt |
|---|---|
| `audio.js` | Tonerkennung und Ukulele-Klang |
| `levels.js` | Welten, Level und Lieder. Neue Lieder hier eintragen |
| `art.js` | alle Bilder |
| `app.js` | Spielablauf, Texte |
| `style.css` | Aussehen und Bewegungen |
| `sw.js` | Offline-Speicher. **Bei jedem Update `VERSION` hochzählen!** |
| `tests/erkennung.js` | prüft die Tonerkennung mit künstlichen Klängen: `node tests/erkennung.js` |
| `tests/spielen.py` | spielt alle Level im Browser durch (Playwright) |

## Datenschutz
Der Ton vom Mikrofon wird nur auf dem Gerät ausgewertet, nicht gespeichert und nicht verschickt. Sterne liegen im Browser unter `ukuzoo-v1`. Für die Ansagen nutzt das Spiel die Stimme des Browsers. Manche dieser Stimmen (z. B. „Natural“ in Edge) schicken den Ansagetext an den Anbieter, nie den Ton vom Mikrofon.

Schrift: Grandstander, SIL Open Font License (`fonts/OFL.txt`).
