/* ==========================================================================
   Leistungsseite: startet jede Szene einmal, wenn sie ins Bild kommt.
   Ohne dieses Skript oder bei reduzierter Bewegung steht das Endbild da.
   ========================================================================== */
(function () {
  'use strict';
  var szenen = [].slice.call(document.querySelectorAll('.lsz'));
  if (!szenen.length || !('IntersectionObserver' in window)) return;

  function spaeter(fn, ms) {
    window.setTimeout(fn, ms);
  }

  /* Die Plätze 1 bis 3 wandern reihum, bis die gewünschte Karte vorn liegt. */
  function nachVorn(el, karte) {
    var karten = [].slice.call(el.querySelectorAll('.lsz__karte'));
    var platz = function (k) { return +k.className.match(/karte--(\d)/)[1]; };
    var um = 3 - platz(karte);
    karten.forEach(function (k) {
      var alt = platz(k), neu = ((alt - 1 + um) % 3) + 1;
      k.classList.remove('lsz__karte--' + alt);
      k.classList.add('lsz__karte--' + neu);
      k.classList.toggle('is-act', k === karte);
      k.setAttribute('aria-pressed', String(k === karte));
    });
  }

  function starte(el) {
    el.classList.add('is-an');
    if (el.classList.contains('lsz--stapel')) {
      spaeter(function () {
        nachVorn(el, el.querySelector('.lsz__karte--3'));
      }, 900);
    }
    if (el.classList.contains('lsz--suche')) {
      var q = el.querySelector('.lsz__q');
      var text = q.getAttribute('data-text') || q.textContent;
      var i = 0;
      (function tippe() {
        q.textContent = text.slice(0, ++i);
        if (i < text.length) return spaeter(tippe, 95 + Math.random() * 70);
        spaeter(function () { el.classList.add('is-treffer'); }, 250);
        spaeter(function () { el.classList.add('is-oben'); }, 1300);
      })();
    }
  }

  szenen.forEach(function (el) {
    el.querySelectorAll('.lsz__karte').forEach(function (k) {
      k.addEventListener('click', function () { nachVorn(el, k); });
    });
  });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  szenen.forEach(function (el) {
    el.classList.add('lsz--warten');
    var q = el.querySelector('.lsz__q');
    if (q) q.textContent = '';
  });

  var io = new IntersectionObserver(
    function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        starte(e.target);
      });
    },
    { threshold: 0.5 }
  );
  szenen.forEach(function (el) {
    io.observe(el);
  });
})();
