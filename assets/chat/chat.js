/* Assistent. Antwortet aus /assets/chat/wissen.json, direkt im Browser.
   Meldet /chat.php, dass die KI eingerichtet ist, formuliert sie die
   Antworten; fällt sie aus, übernimmt wieder die Wissensbasis.
   Wissen und Suche werden erst beim Öffnen geladen. */
(function () {
  'use strict';
  var V = '20270102a';
  var knopf = document.querySelector('[data-chat]');
  if (!knopf || !window.fetch || !window.Promise) return;
  knopf.hidden = false;

  var WA = 'https://wa.me/491792382180';
  var chat, log, form, feld, unter, wissen, ki = false, bereit = null, laeuft = false;
  var verlauf = [];
  try { verlauf = JSON.parse(sessionStorage.getItem('chat')) || []; } catch (e) {}

  function el(tag, klasse, text) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (text) n.textContent = text;
    return n;
  }
  function merke() {
    try { sessionStorage.setItem('chat', JSON.stringify(verlauf.slice(-30))); } catch (e) {}
  }
  function skript(src) {
    return new Promise(function (ja, nein) {
      var s = el('script');
      s.src = src;
      s.onload = ja;
      s.onerror = nein;
      document.head.appendChild(s);
    });
  }

  /* Text ohne HTML; nur Telefonnummer und Mailadresse werden zu Links. */
  function setze(p, text) {
    text.split(/(\+49 179 2382 180|info@mathew-webagency\.de)/).forEach(function (t, i) {
      if (i % 2 === 0) return p.appendChild(document.createTextNode(t));
      var a = el('a', '', t);
      a.href = t[0] === '+' ? 'tel:+491792382180' : 'mailto:' + t;
      p.appendChild(a);
    });
  }
  function zeige(m) {
    var p = el('p', 'chat__m' + (m.ich ? ' chat__m--ich' : ''));
    if (m.ich) p.textContent = m.text;
    else setze(p, m.text);
    log.appendChild(p);
    if (m.link) {
      var a = el('a', 'chat__link', m.link.text);
      a.href = m.link.href;
      if (/^https/.test(a.getAttribute('href'))) { a.target = '_blank'; a.rel = 'noopener'; }
      log.appendChild(a);
    }
    return p;
  }
  function wahl(ids) {
    var alt = log.querySelector('.chat__wahl');
    if (alt) alt.remove();
    if (!ids || !ids.length || !wissen) return;
    var d = el('div', 'chat__wahl');
    ids.forEach(function (id) {
      var e = wissen.eintraege.filter(function (x) { return x.id === id; })[0];
      if (!e) return;
      var b = el('button', '', e.frage);
      b.type = 'button';
      b.addEventListener('click', function () { feld.focus({ preventScroll: true }); frage(e.frage); });
      d.appendChild(b);
    });
    log.appendChild(d);
  }
  function runter(n) {
    /* Anfang der Antwort im Bild halten, nicht ihr Ende. */
    log.scrollTop = n ? Math.max(0, n.offsetTop - log.offsetTop - 60) : log.scrollHeight;
  }

  function lade() {
    if (bereit) return bereit;
    bereit = Promise.all([
      fetch('/assets/chat/wissen.json?v=' + V).then(function (r) { if (!r.ok) throw 0; return r.json(); }),
      skript('/assets/chat/suche.js?v=' + V),
      fetch('/chat.php', { headers: { Accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (d) { ki = d.ki === true; })
        .catch(function () { ki = false; })
    ]).then(function (a) {
      wissen = a[0];
      if (ki) unter.textContent = 'KI-Assistent, kann sich irren';
    });
    bereit.catch(function () { bereit = null; });
    return bereit;
  }

  function lokal(text) {
    var r = window.MwaSuche(wissen, text);
    if (r) {
      var e = r.treffer;
      return { text: (ki && e.antwort_ki) || e.antwort, link: e.link, danach: e.danach };
    }
    return {
      text: 'Darauf habe ich keine sichere Antwort, und raten will ich nicht. Schick die Frage direkt an uns, wir antworten innerhalb von 24 Stunden.',
      link: { text: 'Frage per WhatsApp senden', href: WA + '?text=' + encodeURIComponent(text) },
      danach: ['preis', 'ablauf', 'kontakt']
    };
  }
  function perKi() {
    var ab = window.AbortController ? new AbortController() : null;
    var uhr = setTimeout(function () { if (ab) ab.abort(); }, 25000);
    return fetch('/chat.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ab ? ab.signal : undefined,
      body: JSON.stringify({ verlauf: verlauf.slice(-9).map(function (m) { return { ich: !!m.ich, text: m.text }; }) })
    }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      clearTimeout(uhr);
      if (!d.antwort) throw 0;
      return { text: d.antwort };
    });
  }

  function frage(text) {
    text = text.trim();
    if (!text || laeuft) return;
    laeuft = true;
    wahl(null);
    var m = { ich: 1, text: text };
    verlauf.push(m);
    zeige(m);
    var warte = el('p', 'chat__m chat__tippt');
    warte.setAttribute('aria-hidden', 'true');
    warte.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(warte);
    runter();
    lade().then(function () {
      if (!ki) return lokal(text);
      return perKi().catch(function () { return lokal(text); });
    }).catch(function () {
      return { text: 'Ich kann gerade nicht antworten. Ruf uns an oder schreib uns: +49 179 2382 180.', link: { text: 'WhatsApp öffnen', href: WA } };
    }).then(function (a) {
      warte.remove();
      laeuft = false;
      verlauf.push(a);
      merke();
      var n = zeige(a);
      wahl(a.danach);
      runter(n);
    });
  }

  function baue() {
    chat = el('section', 'chat');
    chat.setAttribute('role', 'dialog');
    chat.setAttribute('aria-labelledby', 'chat-titel');
    chat.tabIndex = -1;
    chat.inert = true;
    chat.innerHTML =
      '<div class="chat__kopf"><div><h2 id="chat-titel">Frag uns</h2><p>Automatischer Assistent</p></div>' +
      '<button class="chat__zu" type="button" aria-label="Chat schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
      '<div class="chat__log" role="log" aria-live="polite" tabindex="0" aria-label="Unterhaltung" data-lenis-prevent></div>' +
      '<form class="chat__form"><input type="text" name="frage" maxlength="500" autocomplete="off" enterkeyhint="send" aria-label="Deine Frage" placeholder="Deine Frage">' +
      '<button type="submit" aria-label="Frage senden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></form>';
    document.body.appendChild(chat);
    log = chat.querySelector('.chat__log');
    form = chat.querySelector('form');
    feld = chat.querySelector('input');
    unter = chat.querySelector('.chat__kopf p');
    chat.querySelector('.chat__zu').addEventListener('click', zu);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (laeuft) return;
      var t = feld.value;
      feld.value = '';
      frage(t);
    });
    chat.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); zu(); } });
    zeige({ text: 'Hallo! Ich bin der digitale Assistent von Kian und Aaron. Was für einen Betrieb hast du, und was soll deine Website für dich tun?' });
    verlauf.forEach(zeige);
    lade().then(function () {
      var letzte = verlauf[verlauf.length - 1];
      wahl(letzte ? letzte.danach : ['preis', 'dauer', 'entwurf', 'auffindbarkeit', 'bestehende']);
      runter();
    }).catch(function () {});
  }
  function auf() {
    if (!chat) baue();
    chat.getBoundingClientRect();
    chat.inert = false;
    knopf.setAttribute('aria-expanded', 'true');
    /* Am Handy nicht sofort die Tastatur öffnen, sie verdeckt die Vorschläge. */
    (window.matchMedia('(hover: hover)').matches ? feld : chat).focus({ preventScroll: true });
    runter();
  }
  function zu() {
    chat.inert = true;
    knopf.setAttribute('aria-expanded', 'false');
    knopf.focus({ preventScroll: true });
  }
  knopf.addEventListener('click', auf);
  [].forEach.call(document.querySelectorAll('[data-chat-auf]'), function (b) {
    b.hidden = false;
    b.addEventListener('click', auf);
  });
})();
