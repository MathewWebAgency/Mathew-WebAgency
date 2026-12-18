/* ==========================================================================
   Leistungsseite: startet jede Szene einmal, wenn sie ins Bild kommt.
   Ohne dieses Skript oder bei reduzierter Bewegung steht das Endbild da.
   ========================================================================== */
(function () {
  'use strict';
  var szenen = [].slice.call(document.querySelectorAll('.lsz'));
  if (!szenen.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function spaeter(fn, ms) {
    window.setTimeout(fn, ms);
  }

  function starte(el) {
    el.classList.add('is-an');
    if (el.classList.contains('lsz--stapel')) {
      var vorn = el.querySelector('.lsz__karte--3');
      spaeter(function () {
        if (vorn) vorn.classList.add('is-act');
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
