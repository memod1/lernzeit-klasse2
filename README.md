# Lernzeit – Klasse 2

**Live:** https://memod1.github.io/lernzeit-klasse2/

Lern-App für die 2. Klasse: **Deutsch, Mathe, Sachunterricht, Englisch**.
Läuft im Browser auf Tablet, Laptop und Handy, offline, ohne Konto. Alle Daten bleiben auf dem Gerät.

## Was sie anders macht

- **Eine Aufgabe pro Bildschirm** – kein Scrollen, keine Ablenkung.
- **Heute-Paket**: 3 kleine Aufgaben, ca. 5 Minuten, danach ist Schluss (kein Endlos-Modus).
- **Kein rotes X, keine Zeitstrafe, kein Streak-Druck.** Falsch = „Fast! Schau nochmal" + Tipp.
- **Pause-Knopf immer sichtbar**: Atemkreis (4 ein – 4 halten – 6 aus), Aufgabe bleibt erhalten.
- **Vorlesen erst nach dem zweiten Tipp.** Der erste Tipp sagt: „Lies sie zuerst selbst – dann lese ich sie dir vor." So bleibt Lesen die Aufgabe, Ton ist die Brücke, kein Ersatz.
- **Einmaliges Aufblinken + Pfeil** statt Dauer-Blinken: bei ADHS zieht Dauerbewegung Aufmerksamkeit vom Text weg.
- **Sticker statt Punkte**: 12 Abzeichen, kein Vergleich, kein Ranking.
- **Elternbereich mit PIN**: pro Fach richtige Antworten, Hinweise, Pausen, echte Lernzeit.
- **Automatische Stufe**: nach zwei richtigen Antworten in Folge wird es schwerer, nach zwei Fehlern wieder leichter.

## Starten

**Am einfachsten lokal:**
```bash
cd /home/josef/projects/lernapp_klasse2
python3 -m http.server 8899
```
Dann im Browser öffnen: `http://<IP-des-Rechners>:8899`

**Auf dem Tablet installieren (PWA):**
- Android/Chrome: Menü → „App installieren" / „Zum Startbildschirm hinzufügen"
- iPad/Safari: Teilen → „Zum Home-Bildschirm"
- Danach startet sie wie eine App, auch offline.

**Wichtig:** Für die Installation und Offline-Funktion muss die App über `http://` oder `https://` laufen, nicht per Doppelklick auf die Datei (`file://`).

## Elternbereich

- Button **„Eltern"** oben rechts, PIN: **1234**
- Dort auch der **Name des Kindes** einstellbar (Begrüßung auf der Startseite).
- PIN ändern: in `app.js` die Zeile `const PIN = "1234";`

## Lehrplanbezug (NRW, Klasse 2)

**300 Aufgaben, je Fach 75** – aufgeteilt in je 25 leichte, 25 mittlere, 25 knifflige.

**Deutsch** (75) – Lesen: Anlaute, Silben, Reime, Sinnentnahme (25) · Rechtschreibung: Groß-/Kleinschreibung, ie, ß, ä/äu, st/sp, Trennung (18) · Sprache untersuchen: Wortarten, Einzahl/Mehrzahl, Satzzeichen, Satzbau (32)

**Mathe** (75) – Zahlen & Operationen: Zahlenraum bis 100, Zehnerübergang, Einmaleins, Umkehraufgaben (55) · Größen & Messen: Geld, Längen, Uhrzeit (12) · Raum & Form: Flächen, Körper, Symmetrie (7) · Daten: Strichliste (1)

**Sachunterricht** (75) – Natur & Tiere: Lebensräume, Jahreszeiten, Wetter, Wasser (46) · Körper & Gesundheit: Sinne, Organe, Ernährung, Zähne (10) · Gesellschaft: Familie, Berufe, Mülltrennung (8) · Verkehr: Ampel, Schulweg, Fahrrad, Helm (6) · Technik: Werkzeuge, Magnetismus, Kompass (5)

**Englisch** (75, freiwillig ab Klasse 2) – Colours (9), School (9), Animals (7), Family (7), Food (7), Numbers (6), Weather (5), Time (4), Days (2), Body (2), Grundwortschatz (17)

### Wiederholungen

- Innerhalb einer Einheit (3 Aufgaben) kommt keine Aufgabe doppelt.
- Die letzten 10 Aufgaben eines Fachs werden übersprungen.
- Falsch beantwortete Aufgaben wandern in eine Merkliste und kommen in der **nächsten** Einheit zuerst wieder – so lange, bis sie richtig gelöst sind.
- Auf höheren Stufen werden Aufgaben der niedrigeren Stufen beigemischt (Stufe 3: 60/25/15), damit der Vorrat nicht zu schnell leer ist.

## Aufgaben erweitern

Alle Aufgaben stehen in `data.js`. Aufbau:

```js
{l:1, q:"7 + 5 = ?", opts:["10","12","13"], a:1, h:"Erst bis 10: 7 + 3 = 10, dann + 2."}
```

- `l` = Stufe 1–3
- `q` = Frage
- `opts` = Antwortmöglichkeiten
- `a` = Index der richtigen Antwort (0 = erste)
- `h` = Hinweis, den sie auf „Ich brauche einen Hinweis" bekommt

Die Reihenfolge der Antworten wird beim Anzeigen gemischt, damit sie nicht nach Position rät.

## Datenschutz

Kein Login, kein Server, keine Werbung, keine Auswertung nach außen. Fortschritt und Name liegen ausschließlich im `localStorage` des Browsers. Löschen: Browserdaten für die Seite entfernen.

## Dateien

```
index.html            App-Gerüst
styles.css            Gestaltung
app.js                Ablauf, Vorlese-Logik, Pausen, Elternbereich
data.js               Aufgabenbank (ca. 100 Aufgaben)
manifest.webmanifest  App-Installation
sw.js                 Offline-Cache
icons/                App-Symbole
```
