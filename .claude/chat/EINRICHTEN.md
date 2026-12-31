# Assistent

Ohne weitere Einrichtung antwortet er aus `assets/chat/wissen.json`, komplett im Browser.

**Antworten ändern:** `baue_wissen.py` bearbeiten, dann ausführen, dann `node .claude/chat/teste.mjs`.
Danach `?v=` von `chat.js` in allen HTML-Dateien und `V` in `chat.js` erhöhen.

## KI dazuschalten

1. **Konto:** platform.claude.com öffnen und registrieren. Das ist ein eigenes Konto, getrennt von claude.ai.
2. **Guthaben:** unter Billing (platform.claude.com/spending/billing) Guthaben kaufen, mindestens 5 Dollar.
3. **Ausgabenlimit:** unter platform.claude.com/spending/spend-limits bei "Monthly spend limit" zum Beispiel 20 Dollar setzen. Danach stoppt die KI, und der Assistent antwortet wieder aus der festen Liste.
4. **Schlüssel:** unter platform.claude.com/keys/api-keys "Create key". Er wird nur einmal angezeigt. Nicht in Chats, Mails oder das Repository kopieren.
5. **Hostinger:** im Dateimanager **eine Ebene über `public_html`** die Datei `mwa-chat-config.php` anlegen:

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

Kosten je Antwort, grob gerechnet (Preise vom 2026-12-31): Opus etwa 1 bis 6 Cent, Haiku deutlich unter 1 Cent.

6. Vorher Auftragsverarbeitung mit Anthropic klären und diesen Absatz in `datenschutz.html` unter „Assistent“ ergänzen (rechtlich prüfen lassen):

> Wenn du dem Assistenten eine Frage stellst, übertragen wir sie zusammen mit den letzten Nachrichten des Gesprächs über unseren Server an die Claude API von Anthropic. Dort wird die Antwort erzeugt. Dabei können Daten in die USA übermittelt und beim Anbieter bis zu 30 Tage gespeichert werden. Deine IP-Adresse geben wir nicht weiter. Bitte schreib nichts Vertrauliches in den Chat.

7. `https://mathew-webagency.de/chat.php` aufrufen: Es muss `{"ki":true}` erscheinen.

`chat.php` wurde lokal nicht ausgeführt, weil auf dem Mac kein PHP installiert ist. Nach dem ersten Hochladen testen.
