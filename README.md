# Mathew WebAgency – Website

Statische Website für **mathew-webagency.de**. Kein Framework, kein Build-Step:
HTML, CSS, Vanilla JS. Alle Abhängigkeiten liegen lokal im Repo – es werden zur
Laufzeit keine externen Server kontaktiert (relevant für die DSGVO).

## Seiten

```
index.html          Startseite: Hero, „Die Baustelle“, Leistungen, Ablauf, FAQ
leistungen.html     Drei Leistungen im Detail (#websites #auffindbarkeit #betreuung)
ablauf.html         Fünf Phasen von Erstgespräch bis Betreuung + Garantien
ueber-uns.html      Haltung, Vergleich zur klassischen Agentur, Grundsätze
kontakt.html        Formular, Direktkontakt, FAQ vor dem Erstgespräch
impressum.html      Echte Angaben (Kian Mathew, Selm)
datenschutz.html    Von der Live-Seite übertragen und angepasst
agb.html            Von der Live-Seite übertragen – gegen Original abgleichen
404.html            Fehlerseite
```

Kein Referenz-/Projektbereich: auf Wunsch des Inhabers vollständig entfernt, bis
echte, freigegebene Projekte vorliegen. Ebenso kein Video und kein Marketing –
das Unternehmen macht ausschließlich Webdesign.

## Designsystem „Werkstatt“

Alle Tokens stehen oben in `assets/css/site.css` unter `:root`.

| Token | Wert | Verwendung |
|---|---|---|
| `--paper` | `#EDEBE0` | Leinen, warme Seitenbasis mit Grünstich |
| `--paper-2` | `#F5F3EA` | Karten, erhöhte Flächen |
| `--ink` | `#26341F` | Moos, dunkle Bänder und Seitenköpfe |
| `--on-paper` | `#1E2718` | Olivschwarz, Text auf Leinen (12,9:1) |
| `--gruen` | `#3B6526` | Moosgrün: Knöpfe, Links, zweite Zeile im Satzpaar |
| `--gruen-hell` | `#C9D56E` | Flechte: Grün auf dunklem Grund |

Schriften (selbst gehostet in `assets/fonts/`):

- **Mona Sans** (variabel) für Überschriften, in Versalien, Gewicht 800.
  Eine schmale Grotesk aus der Tradition von Schildern und Fahrzeugbeschriftung.
- **Karla** (variabel) für Fließtext, Knöpfe und Beschriftungen.
- **Space Mono** nur im Browserrahmen des Beispiels (`--code`).
- **Archivo** gehört der Tischlerei Brinkmann (`--bk-font`), nicht uns.

Die Vergleichsseite mit den drei damals vorgelegten Richtungen liegt nicht im Repo.

Radien: nur `3px`, `6px`, `10px` und echte Pillen. Nichts dazwischen.

## „Die Übergabe“: vom Hero in die Baustelle

Beim ersten Scrollen löst sich die grüne Hero-Zeile „Deine Website sollte es auch
sein.“ von der Seite. Sie bleibt am Bildschirm stehen und schrumpft, während der
Hero unter ihr wegscrollt und der Browserrahmen von unten heraufkommt. Sobald der
Kopf der Baustelle ihre Höhe erreicht, nimmt er sie mit nach oben; dort wird sie
zur Überschrift `.rb__title`. In den letzten acht Prozent blendet das fliegende
Doppel zur echten Überschrift über.

- `initHandOff()` in `assets/js/site.js`, ein fest liegendes Doppel (`.handoff`,
  aria-hidden), pro Bild nur `transform` und `opacity`.
- Das Ziel bekommt die skalierte Breite der Startzeile, damit beide an denselben
  Stellen umbrechen. Gemessen deckt sich die Landung auf den Pixel, am Handy und
  am Rechner.
- Erste Hero-Zeile und Knopf blenden im ersten Viertel der Strecke aus, sonst
  scrollt der Knopf auf dem Handy durch die fliegende Zeile.
- Bei `prefers-reduced-motion: reduce` entfällt die Übergabe komplett.

## „Die Baustelle“ – die Signature-Animation

Der Abschnitt `#baustelle` auf der Startseite ist das eine Element, das die Seite
merkbar macht: Eine Baukastenseite wird beim Scrollen abgerissen und neu gebaut.

Durchgespielt wird das an **Tischlerei Brinkmann** – einem erfundenen Beispiel-
betrieb. Beide Zustände zeigen denselben Betrieb, von `www.tischlerei-brinkmann.de/start.htm`
zu `tischlerei-brinkmann.de`. Dass der Betrieb erfunden ist, steht sichtbar in der
Sektion (`.rb__disclaimer`) – das bleibt so, solange kein echter Kunde als Beispiel
freigegeben ist.

- Die Bühne klebt per CSS (`position: sticky`) – funktioniert auch ohne JS.
- GSAP + ScrollTrigger scrubben eine Timeline über die Scrollstrecke
  (`scrub: 0.7`), das Tempo hängt also am Rad des Nutzers, nicht an einem Timer.
- Animiert werden ausschließlich `transform`, `opacity` und `clip-path`.
- Phasen: Bestand → Abriss → Bauline → Aufbau → Fertig. Die Texte dazu stehen
  im Array `beats` in `assets/js/site.js`.
- Unter 900px läuft eine vereinfachte Fassung (kein Handy-Mockup, Hochkantrahmen).
- Bei `prefers-reduced-motion: reduce` entfällt das Pinning komplett; stattdessen
  stehen beide Zustände als ruhige Karten nebeneinander (`.rb__static`).

## Lokale Vorschau

```bash
python3 -m http.server 4173
```

Dann `http://localhost:4173` öffnen. Die Seiten verlinken absolut (`/assets/…`),
ein Server ist deshalb nötig – Doppelklick auf die HTML-Datei reicht nicht.

## Offene TODOs vor dem Launch

Erledigt am 2026-08-19: Formular an Formspree angeschlossen (`myeglzod`, per
`fetch` mit Bestätigung auf der Seite, Endpoint durchgetestet, HTTP 200), Logo
als Monogramm in Header und Footer, Anschrift im Schema-Markup, Teilbild und
App-Symbol neu gebaut.

1. **AGB abgleichen** – der Text wurde von der Live-Seite übertragen, ließ sich
   dort aber nur zusammengefasst abrufen. Vor dem Launch gegen den Originalwortlaut
   prüfen. Der Hinweiskasten auf der Seite bleibt stehen, bis das erledigt ist.
2. **Auftragsverarbeitungsvertrag mit Formspree schließen** – Abschnitt 4 der
   Datenschutzerklärung nennt einen AV-Vertrag samt EU-Standardvertragsklauseln.
   Der Satz ist erst wahr, wenn der Vertrag im Formspree-Konto tatsächlich
   abgeschlossen ist. Bis dahin behauptet die Seite etwas, das es nicht gibt.
3. **Preise** – erst nennen, wenn das Modell final ist. Die Seite verkauft aktuell
   das Modell, nicht die Zahlen.
4. **Domain prüfen** – Canonical-, OG-URLs und `sitemap.xml` zeigen auf
   `https://mathew-webagency.de/`.

## Deployment

Zielumgebung ist FTP auf Hostinger: den kompletten Ordnerinhalt in `public_html/`
hochladen. Es gibt keinen Build-Schritt – was im Repo liegt, ist was live geht.
`.claude/` muss nicht mit hochgeladen werden.

**`.htaccess` unbedingt mit hochladen.** Die Datei beginnt mit einem Punkt und wird
von vielen FTP-Programmen standardmäßig ausgeblendet – im FileZilla unter
*Server → Versteckte Dateien anzeigen* einschalten. Ohne sie fehlen Komprimierung
(CSS geht dann mit 72 statt 20 KB über die Leitung), Zwischenspeicher-Regeln, die
Weiterleitung auf https und ohne `www`, die Sicherheits-Kopfzeilen und die
404-Seite. Sie ist der größte einzelne Hebel für die Ladezeit.

**Nach dem ersten Upload prüfen:**

1. `https://mathew-webagency.de` lädt und leitet von `http://` und von `www.` weiter
2. Kontaktformular einmal echt absenden – kommt die Mail an?
3. In der Google Search Console `sitemap.xml` einreichen
4. Rich-Results-Test für Start- und Kontaktseite (dort liegt das FAQ-Markup)

**Nach jeder CSS- oder JS-Änderung: `python3 .claude/schlank.py`.** Bearbeitet werden
`assets/css`, `assets/js` und `assets/chat`. Ausgeliefert wird `assets/min` (gleicher Inhalt
ohne Kommentare). Das Skript baut diese Dateien und setzt die Version in allen HTML-Seiten.
Ohne den Lauf sieht man die Änderung nicht. Nach neuem Wissen für den Assistenten zusätzlich
`V` in `assets/chat/chat.js` erhöhen, nach neuen Filmen die Version in `verwandlung.js`.

Die Bibliotheken in `assets/js/` (GSAP, ScrollTrigger, Lenis) ändern sich nicht und
brauchen keine Version.

**Die Skripte werden nicht überall geladen.** GSAP und ScrollTrigger kosten zusammen
45 KB komprimiert und werden nur dort eingebunden, wo sie etwas tun:

| Seite | geladen |
|---|---|
| `index`, `ablauf` | GSAP + ScrollTrigger + Lenis (gepinnte Features) |
| `leistungen`, `ueber-uns`, `kontakt` | GSAP + Lenis (nur die Kopf-Öffnung) |
| `impressum`, `datenschutz`, `agb`, `404` | nur Lenis |

Die Reveals laufen über `IntersectionObserver` und brauchen kein GSAP. Wer einer
Seite eine gepinnte Animation gibt, muss ScrollTrigger dort ergänzen.
