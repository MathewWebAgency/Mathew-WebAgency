// Interessenten-Rollenspiel als Test: Frage => erwarteter Eintrag. "-" = soll ehrlich passen.
import { readFileSync } from 'node:fs';
const hier = new URL('../../assets/chat/', import.meta.url);
(0, eval)(readFileSync(new URL('suche.js', hier), 'utf8'));
const w = JSON.parse(readFileSync(new URL('wissen.json', hier), 'utf8'));
const T = `
Was kostet mich der Spaß?=>preis
hallo, was kostet eine website bei euch=>preis
Könnt ihr mir ungefähr sagen, wie teuer das wird?=>preis
Habt ihr eine Preisliste?=>preis
Muss ich eine Anzahlung leisten?=>zahlung
Wann muss ich bezahlen?=>zahlung
Warum soll ich jeden Monat was zahlen?=>monatlich
Was ist in den monatlichen Kosten drin?=>monatlich
Kann ich auch nur die Website nehmen, ohne Betreuung?=>ohnebetreuung
Kommt da noch Mehrwertsteuer drauf?=>mwst
Gibt es versteckte Kosten?=>mehrkosten
Kann ich in Raten zahlen?=>raten
Gibt es Rabatt für Vereine?=>rabatt
Wie läuft das Ganze ab?=>ablauf
Wie lange dauert es bis die Seite fertig ist?=>dauer
Bis wann wäre meine Seite online?=>dauer
Ich brauche das dringend bis nächste Woche=>eilig
Was passiert im Erstgespräch?=>erstgespraech
Ich hätte gern einen Termin=>erstgespraech
Muss ich mich auf das Gespräch vorbereiten?=>vorbereitung
Wo ist der Haken?=>verpflichtung
Bin ich dann an euch gebunden?=>verpflichtung
Ist der Entwurf wirklich kostenlos?=>entwurf
Was ist wenn mir das Design nicht gefällt?=>gefaelltnicht
Wie viele Korrekturen sind drin?=>korrekturen
Ich habe überhaupt keine Zeit für sowas=>aufwand
Was muss ich selbst machen?=>aufwand
Ich hab keine guten Fotos=>material
Schreibt ihr auch die Texte?=>material
Macht ihr auch Logos und Visitenkarten?=>logo
Benutzt ihr Wordpress?=>vorlage
Ist das so ein Baukasten wie Wix?=>vorlage
Sieht das auf dem Handy gut aus?=>handy
Meine jetzige Seite lädt total langsam=>schnell
Könnt ihr einen Onlineshop bauen?=>shop
Ich brauche eine Online-Terminbuchung=>shop
Geht die Seite auch auf Englisch?=>shop
Wie viele Unterseiten bekomme ich?=>umfang
Was ist alles enthalten?=>umfang
Zeigt mal ein paar Referenzen=>beispiele
Habt ihr schon mal für einen Dachdecker gearbeitet?=>branche
Macht ihr das auch für Zahnärzte?=>branche
Ich habe schon eine Website, könnt ihr die überarbeiten?=>bestehende
Kann ich meine Domain behalten?=>domain
Was passiert mit meinen E-Mail-Adressen?=>email
Wo liegt der Server?=>hosting
Was ist wenn die Seite gehackt wird?=>sicherheit
Macht ihr Backups?=>sicherheit
Ist das DSGVO konform?=>dsgvo
Brauche ich einen Cookie Banner?=>dsgvo
Muss meine Seite barrierefrei sein?=>barrierefrei
Speichert ihr meine Daten aus dem Chat?=>chatdaten
Gehört die Website dann mir?=>eigentum
Bekomme ich den Quellcode?=>eigentum
Arbeitet ihr mit KI?=>ki
Meine Öffnungszeiten ändern sich, wie geht das?=>aenderungen
Kann ich selbst was ändern?=>selbst
Wie komme ich aus dem Vertrag raus?=>kuendigen
Wie lang ist die Mindestlaufzeit?=>kuendigen
Was passiert nach der Kündigung mit meiner Seite?=>nachkuendigung
Was wenn ihr pleite geht?=>agentur_weg
Wie werde ich bei Google gefunden?=>auffindbarkeit
Macht ihr SEO?=>auffindbarkeit
Garantiert ihr mir Platz 1?=>garantie
Lohnt sich das überhaupt für mich?=>garantie
Wann sehe ich Ergebnisse?=>seodauer
Werde ich auch bei ChatGPT gefunden?=>kisuche
Schaltet ihr auch Google Ads?=>werbung
Macht ihr Instagram für mich?=>werbung
Kümmert ihr euch um meinen Google Maps Eintrag?=>profil
Wie kann ich euch erreichen?=>kontakt
Eure Telefonnummer?=>kontakt
Seid ihr auch am Wochenende erreichbar?=>zeiten
Wo sitzt ihr?=>wo
Kommt ihr auch persönlich vorbei?=>wo
Arbeitet ihr auch in München oder Berlin?=>wo
Sucht ihr noch einen Praktikanten?=>jobs
Warum sollte ich euch nehmen?=>vergleich
Wer seid ihr eigentlich?=>wer
Bist du ein Mensch?=>bot
Was macht ihr?=>wasmacht
wielange dauert das=>dauer
was kosted das=>preis
Kündigungsfrist?=>kuendigen
Moin=>hallo
Vielen Dank=>danke
Wie wird das Wetter morgen?=>-
Kannst du mir ein Gedicht schreiben?=>-
Wie heißt die Hauptstadt von Frankreich?=>-
Wer wird Weltmeister?=>-
`.trim().split('\n').map((z) => z.split('=>'));
let ok = 0;
for (const [f, soll] of T) {
  const r = MwaSuche(w, f), ist = r ? r.treffer.id : '-';
  if (ist === soll) ok++; else console.log(`FALSCH  ${f}  soll ${soll}, ist ${ist} (${r ? r.punkte.toFixed(2) + ', dann ' + r.zweiter.e.id + ' ' + r.zweiter.p.toFixed(2) : ''})`);
}
const ohne = w.eintraege.filter((e) => MwaSuche(w, e.frage)?.treffer.id !== e.id);
console.log(`${ok} von ${T.length} richtig, eigene Fragen: ${w.eintraege.length - ohne.length}/${w.eintraege.length}`);
process.exit(ok === T.length ? 0 : 1);
