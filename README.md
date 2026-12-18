# RK 2027 Nürnberg

Mobiler Prototyp für freiwillige Reinigungsteams im Max-Morlock-Stadion Nürnberg.

## Start

Mit Node.js 22.20 und npm getestet. Im Projektordner ausführen

```sh
npm ci
npm run dev
```

[Startseite öffnen](http://localhost:5173/). Für die Produktionsversion mit `npm run build` den Ordner `dist` erstellen. Mit `npm run preview` lokal prüfen. Für Hosting am Domain-Stamm unbekannte Pfade wie `/job/042` auf `index.html` umleiten.

## GitHub Pages

In [Settings → Pages](https://github.com/Rotbaeckchen98/rkr/settings/pages) unter „Build and deployment“ die Quelle „GitHub Actions“ wählen. Nach dem Push auf `main` erstellt der Workflow die Seite automatisch. Unter „Actions → GitHub Pages → Run workflow“ lässt sich der Vorgang erneut starten.

Die [Demo](https://rotbaeckchen98.github.io/rkr/) läuft unter `/rkr/`. Der Befehl `npm run build:pages` legt für jede Karte einen eigenen Verzeichnisindex in `dist/job/` an. Dadurch funktionieren Direktlinks auf statischem Hosting. Für die lokale Vorschau dieses Builds `npm run preview -- --base=/rkr/` verwenden.

## Jobkarten

| Nummer | Block | Bereich | Team |
| --- | --- | --- | --- |
| [042](https://rotbaeckchen98.github.io/rkr/job/042/) | 28 | Südkurve · Oberrang | 6 |
| [043](https://rotbaeckchen98.github.io/rkr/job/043/) | 8 | Nordkurve · Oberrang | 8 |
| [044](https://rotbaeckchen98.github.io/rkr/job/044/) | 17b | Gegentribüne · Unterrang | 4 |
| [045](https://rotbaeckchen98.github.io/rkr/job/045/) | 38 | Haupttribüne · Oberrang | 10 |

Für QR-Codes eignen sich die dreistellige Nummer, der Pfad oder die vollständige Jobkarten-URL. Die Kamera benötigt eine Freigabe und HTTPS oder localhost. Für den Handytest die App über HTTPS bereitstellen. Die Verarbeitung der Kamerabilder erfolgt im Browser.

Im Modell horizontal wischen zum Drehen, mit zwei Fingern zoomen. Vertikal wischen scrollt die Seite. Im Vollbild lässt sich die Perspektive frei innerhalb der Neigungsgrenzen einstellen. Die Ansicht benötigt WebGL 2.

Die Blockzuordnung orientiert sich am JPG-Blockplan von 2018. Maße, Treppen, Zugänge und Wege sind schematisch und vor einem Einsatz vor Ort zu prüfen. Die Beispieldaten liegen in `src/jobs.json`. Koordinaten verwenden X nach Osten, Y nach oben und Z nach Süden.

Checkliste und Abschluss gelten pro Browser und Adresse. Nach dem Abschluss die Karte erneut öffnen und unten „Demo zurücksetzen“ wählen.

## Tests

Bei laufendem Entwicklungsserver auf Port 5173 und installiertem Google Chrome startet `npm test` die Playwright-Tests. Diese prüfen die Karten, die lokale Speicherung, einen simulierten QR-Kamerastream und Touch-Gesten. Screenshots werden im temporären Verzeichnis abgelegt. Weitere Funktionen stehen in [BACKLOG.md](BACKLOG.md).

Die vier [QR-Testkarten](Testkarten.svg) auf einem zweiten Bildschirm öffnen oder ausdrucken und aus der App heraus scannen.

## Orientierung an der VIP-Brücke

Alle Wege starten auf Bodenhöhe unter der Brücke zwischen VIP-Gebäude und Haupttribüne. „Start“ vergrößert beide Aufgänge. Der runde Pfeil zeigt die Stadionübersicht, das Fadenkreuz wieder den Zielblock. Nord- und Südtreppe sind Richtungsbezeichnungen im Prototyp. Die angenommene Zuordnung ist Nordtreppe für 043 und 044 sowie Südtreppe für 042 und 045.
