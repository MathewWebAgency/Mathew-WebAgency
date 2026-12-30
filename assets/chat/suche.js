/* Findet zu einer Frage den passenden Eintrag aus wissen.json.
   Läuft komplett im Browser. */
(function (root) {
  'use strict';
  function norm(s) {
    return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9@.\- ]+/g, ' ').replace(/[.\-]+( |$)/g, ' ').replace(/\s+/g, ' ').trim();
  }
  /* Ein Vertipper: ein Buchstabe falsch, zu viel, zu wenig oder vertauscht. */
  function nah(a, b) {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    var x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) ||
      (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  function bereite(w) {
    var n = {};
    w.eintraege.forEach(function (e) {
      e._w = e.worte.map(norm);
      e._f = norm(e.frage);
      e._w.forEach(function (x) { n[x] = (n[x] || 0) + 1; });
    });
    w._n = n;
    return w;
  }
  function suche(w, frage) {
    if (!w._n) bereite(w);
    var f = norm(frage), t = f.split(' '), satz = ' ' + f + ' ';
    var liste = w.eintraege.map(function (e) {
      if (e._f === f) return { e: e, p: 99 };
      var p = 0;
      e._w.forEach(function (x) {
        var g = 0;
        if (x.indexOf(' ') > 0) {
          if (satz.indexOf(' ' + x) >= 0) g = 2.2 + x.length / 12;
        } else {
          t.forEach(function (k) {
            var h = 0;
            if (k === x) h = 1.5;
            else if (x.length >= 3 && k.indexOf(x) === 0) h = 1.25;
            else if (x.length >= 6 && k.indexOf(x) > 0) h = 0.95;
            else if (x.length >= 6 && nah(k.slice(0, Math.max(x.length, Math.min(k.length, x.length))), x)) h = 0.8;
            g = Math.max(g, h * (0.75 + Math.min(x.length, 12) / 24));
          });
        }
        p += g / Math.sqrt(w._n[x]);
      });
      return { e: e, p: p };
    }).sort(function (a, b) { return b.p - a.p; });
    /* Ein Gruß vor der Frage zählt nicht. */
    if (/^(hallo|danke)$/.test(liste[0].e.id) && liste[1].p >= 0.9) liste.shift();
    return liste[0].p >= 0.9 ? { treffer: liste[0].e, punkte: liste[0].p, zweiter: liste[1] } : null;
  }
  root.MwaSuche = suche;
})(typeof window !== 'undefined' ? window : globalThis);
