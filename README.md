# Spiessmomente (Demo)

Onepager mit HTML, CSS und JavaScript, ohne Framework und Build-Schritt.

## Lokal starten

    python3 -m http.server 8000

Dann http://localhost:8000 öffnen.

## Veröffentlichen

- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main` / `(root)`. Alle Pfade sind relativ, die Seite läuft also auch unter `/spiessmomente/`.
- **Netlify:** Repository verbinden. `netlify.toml` ist fertig, ein Build-Befehl ist nicht nötig.

## Fehlende Dateien einsetzen

In `index.html` nach `Platzhalter` und `HERO-VIDEO` suchen. Dort stehen die vorgesehenen Dateinamen und Beispielcode.

| Was | Ziel | Empfehlung |
| --- | --- | --- |
| Logo als Originaldatei | `assets/img/logo.webp` (aktuell Ausschnitt aus dem Flyer) | SVG oder PNG, mind. 600 px |
| Hero-Video | `assets/video/hero.mp4` | ohne Ton, 8 bis 12 s, unter 4 MB |
| Galerie | `galerie-1.webp`, `galerie.mp4` | 1200 px breit, unter 200 KB |

Video komprimieren:

    ffmpeg -i original.mov -an -vf "scale=-2:1080" -c:v libx264 -crf 27 -pix_fmt yuv420p -movflags +faststart assets/video/hero.mp4
    ffmpeg -i assets/video/hero.mp4 -frames:v 1 -q:v 80 assets/img/doenerspiess.webp

Die Farben aus Flyer und Logo stehen oben in `css/style.css`.

## Vor dem Livegang

1. Platzhalter in `impressum.html` und `datenschutz.html` ausfüllen und rechtlich prüfen lassen.
2. Formular anschließen: Für Netlify Forms dem `<form>` die Attribute `name="anfrage" method="POST" data-netlify="true"` geben und den Demo-Teil im `submit`-Handler von `js/main.js` durch den Versand ersetzen. Auf GitHub Pages funktioniert Netlify Forms nicht.
3. `noindex` in allen drei HTML-Dateien und in `netlify.toml` entfernen, Demo-Hinweis im Footer löschen.
4. Neue Domain eintragen: `https://navido97.github.io/spiessmomente/` in `index.html`, `robots.txt` und `sitemap.xml` durch die endgültige Adresse ersetzen (Canonical, Vorschaubild, strukturierte Daten).
5. Bildrechte und Einwilligung der abgebildeten Personen klären.
6. Nach dem Livegang: Google Search Console einrichten, Sitemap einreichen und ein Google-Unternehmensprofil als Betrieb mit Einzugsgebiet anlegen.

Preis, Pakete und FAQ stehen in `index.html` doppelt: sichtbar und im Block `application/ld+json`. Änderungen immer an beiden Stellen machen.

## Google Analytics und Google Ads

Alles ist in `js/analytics.js` vorbereitet und ausgeschaltet, solange dort keine Mess-ID steht. Mit ID erscheint ein Banner. Google wird erst nach Zustimmung geladen, Statistik und Werbemessung sind getrennt wählbar.

### Einschalten

1. Auf https://analytics.google.com eine GA4-Property anlegen (Zeitzone Deutschland, Euro) und einen Web-Datenstream für die Adresse der Seite. Das geht auch vor dem Domainkauf, die Adresse lässt sich später ändern.
2. Mess-ID (`G-...`) in `js/analytics.js` bei `measurementId` eintragen.
3. Im Datenstream unter "Optimierte Analysen" die Formularinteraktionen ausschalten, die Seite misst das Formular selbst.
4. Platzhalter zu Google Analytics in `datenschutz.html` ausfüllen und prüfen lassen.
5. Sobald das Formular wirklich versendet: `demo` auf `false` setzen. Bis dahin heißt das Ereignis `demo_anfrage`, damit Testanfragen nicht als echte Anfragen zählen.

### Ereignisse

| Ereignis | Wann | Schlüsselereignis |
| --- | --- | --- |
| `generate_lead` | Anfrage abgesendet, mit `paket` und `anlass` | ja |
| `anruf_klick` | Klick auf eine Telefonnummer | ja |
| `email_klick` | Klick auf die E-Mail-Adresse | optional |
| `paket_auswahl` | Klick auf "Paket anfragen", mit `paket` | nein |
| `anfrage_start` | erste Eingabe im Formular | nein |

In GA4 `generate_lead` und `anruf_klick` als Schlüsselereignis markieren und `paket` und `anlass` als benutzerdefinierte Dimensionen (Ereignisbereich) anlegen. Name, E-Mail, Telefon, Ort und Nachricht werden nie übergeben.

### Suchanzeigen auswerten

- **Google Ads:** In GA4 unter Verwaltung > Verknüpfungen das Ads-Konto verbinden, in Google Ads die automatische Tag-Kennzeichnung einschalten und die Schlüsselereignisse als Conversions importieren.
- **Andere Anzeigen (z. B. Bing, Instagram):** Links mit UTM-Parametern versehen, etwa `?utm_source=bing&utm_medium=cpc&utm_campaign=hamburg-geburtstag`.
- Besucher ohne Einwilligung fehlen in den Zahlen. Google Ads zeigt deshalb mehr Klicks als Analytics Sitzungen.
