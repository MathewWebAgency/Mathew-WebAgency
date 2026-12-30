# Assistent

Ohne weitere Einrichtung antwortet er aus `assets/chat/wissen.json`, komplett im Browser.

**Antworten ändern:** `baue_wissen.py` bearbeiten, dann ausführen, dann `node .claude/chat/teste.mjs`.
Danach `?v=` von `chat.js` in allen HTML-Dateien und `V` in `chat.js` erhöhen.

## KI dazuschalten

1. In der Claude Console (platform.claude.com) ein Konto mit Guthaben und **Ausgabenlimit** anlegen, dort einen API-Schlüssel erzeugen.
2. Bei Hostinger im Dateimanager **eine Ebene über `public_html`** die Datei `mwa-chat-config.php` anlegen:

```php
<?php
return [
    'schluessel' => 'HIER DEN SCHLUESSEL EINTRAGEN',
    'modell'     => 'claude-opus-5-6',   // deutlich günstiger: claude-haiku-5-5
    'domain'     => 'mathew-webagency.de',
    'je_stunde'  => 30,    // Fragen je Besucher
    'je_tag'     => 400,   // Fragen insgesamt, begrenzt die Kosten
];
```

3. Vorher Auftragsverarbeitung mit Anthropic klären und diesen Absatz in `datenschutz.html` unter „Assistent“ ergänzen (rechtlich prüfen lassen):

> Wenn du dem Assistenten eine Frage stellst, übertragen wir sie zusammen mit den letzten Nachrichten des Gesprächs über unseren Server an die Claude API von Anthropic. Dort wird die Antwort erzeugt. Dabei können Daten in die USA übermittelt und beim Anbieter bis zu 30 Tage gespeichert werden. Deine IP-Adresse geben wir nicht weiter. Bitte schreib nichts Vertrauliches in den Chat.

4. `https://mathew-webagency.de/chat.php` aufrufen: Es muss `{"ki":true}` erscheinen.

`chat.php` wurde lokal nicht ausgeführt, weil auf dem Mac kein PHP installiert ist. Nach dem ersten Hochladen testen.
