# Spiessmomente

https://spiessmomente.de, Hosting bei Netlify

Onepager mit HTML, CSS und JavaScript, ohne Framework und Build-Schritt.

## Lokal starten

    python3 -m http.server 8000

Dann http://localhost:8000 öffnen.

## Veröffentlichen

Jeder Push auf `main` wird von Netlify automatisch veröffentlicht. `netlify.toml` ist fertig, ein Build-Befehl ist nicht nötig.

## Anfrageformular (Netlify Forms)

1. In Netlify unter **Forms** auf **Enable form detection** klicken. Das gilt erst ab der nächsten Veröffentlichung, also danach unter **Deploys** neu veröffentlichen.
2. Unter **Forms** erscheint das Formular `anfrage`.
3. Unter **Forms > Submission notifications > Add notification** die Empfänger eintragen. Externe Adressen müssen eine Bestätigungsmail anklicken.
4. Testanfrage senden, auch den Spam-Ordner und die Spam-Liste in Netlify prüfen.

Lokal zeigt das Formular nach dem Absenden eine Fehlermeldung, weil der Versand nur bei Netlify funktioniert. Erledigte Anfragen regelmäßig in Netlify löschen.

## Fehlende Dateien einsetzen

In `index.html` nach `HERO-VIDEO` suchen. Dort stehen die vorgesehenen Dateinamen und Beispielcode.

| Was | Ziel | Empfehlung |
| --- | --- | --- |
| Logo als Originaldatei | `assets/img/logo.webp` (aktuell Ausschnitt aus dem Flyer) | SVG oder PNG, mind. 600 px |
| Hero-Video | `assets/video/hero.mp4` | ohne Ton, 8 bis 12 s, unter 4 MB |

Video komprimieren:

    ffmpeg -i original.mov -an -vf "scale=-2:1080" -c:v libx264 -crf 27 -pix_fmt yuv420p -movflags +faststart assets/video/hero.mp4
    ffmpeg -i assets/video/hero.mp4 -frames:v 1 -q:v 80 assets/img/doenerspiess.webp

Die Farben aus Flyer und Logo stehen oben in `css/style.css`.

## Vor dem Werbestart

1. Gewerbe anmelden, Impressum und Datenschutz rechtlich prüfen lassen.
2. Einwilligung der abgebildeten Personen und Bildrechte klären.
3. `noindex` in allen HTML-Dateien außer `danke.html` und in `netlify.toml` entfernen.
4. Google Search Console einrichten und die Sitemap einreichen, Google-Unternehmensprofil mit Einzugsgebiet anlegen.

Pakete und FAQ stehen in `index.html` doppelt: sichtbar und im Block `application/ld+json`. Änderungen immer an beiden Stellen machen.

## Google Analytics

Vorerst entfernt, die Seite setzt keine Cookies. Die fertige Fassung mit Einwilligungsbanner und Ereignissen liegt im Commit `095d04e` (`js/analytics.js`, Banner-Stile in `css/style.css`, Anleitung in dieser README). Beim Wiedereinbau muss auch `datenschutz.html` ergänzt werden.

`js/main.js` ruft `spiessTrack` nur auf, wenn die Datei eingebunden ist.
