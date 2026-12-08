# Lernzeit – Klasse 2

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
