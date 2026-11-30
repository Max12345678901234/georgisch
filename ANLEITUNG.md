# Georgisch lernen – Installation

Die App ist eine installierbare Web-App (PWA). Einmal online gestellt, läuft sie auf dem Handy
mit eigenem Icon, im Vollbild und komplett offline.

## 1. Online stellen (kostenlos über GitHub Pages)

1. Auf github.com einloggen und oben rechts „+“ → „New repository“ wählen.
   Name z. B. `georgisch`, Sichtbarkeit **Public**, dann „Create repository“.
2. Auf der neuen Seite „uploading an existing file“ anklicken und **den gesamten Inhalt dieses
   Ordners** hineinziehen – also `index.html`, `app.js`, `data.js`, `sw.js`,
   `manifest.webmanifest` sowie die Ordner `fonts` und `icons`. Dann „Commit changes“.
3. Im Repository „Settings“ → „Pages“ → bei „Branch“ `main` und `/ (root)` wählen → „Save“.
4. Nach ein bis zwei Minuten ist die App erreichbar unter
   `https://DEIN-NAME.github.io/georgisch/`

## 2. Auf dem Handy installieren

- **iPhone (Safari):** Adresse öffnen → unten „Teilen“ → „Zum Home-Bildschirm“.
- **Android (Chrome):** Adresse öffnen → Menü (⋮) → „App installieren“.

Danach die App einmal öffnen, solange du Internet hast – ab dann funktioniert sie offline.

## 3. Wichtig: Dein Fortschritt

Der Lernfortschritt liegt nur auf deinem Handy. Wenn du die App löschst, ist er weg.
Unter **Einstellungen → Sicherung** kannst du ihn als Datei oder Text sichern und wieder einspielen.
Mach das ab und zu, vor allem vor einem Handywechsel.

## 4. Updates einspielen

Neue Dateien einfach im Repository ersetzen und in `sw.js` die Zeile `VERSION` hochzählen
(z. B. `ka-1.0.1`). Die App holt sich die neue Version beim nächsten Öffnen mit Internet,
spätestens beim übernächsten Start ist sie aktiv. Der Fortschritt bleibt erhalten.

## Inhalt

- Modul 1: Alphabet (33 Buchstaben in 7 Einheiten, Lese- und Schreibübungen)
- Modul 2: Begrüßen, Höflichkeit, sich vorstellen (5 Lektionen)
- Modul 3: Zahlen, Einkaufen, Essen & Trinken (5 Lektionen)
- Modul 4: Grundgrammatik – Pronomen, sein, haben, Fragen, wichtige Verbformen (5 Lektionen)

Neue Inhalte kommen in `data.js` dazu – die Umschrift wird automatisch erzeugt.
