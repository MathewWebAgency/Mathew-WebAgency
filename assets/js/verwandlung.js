/* ==========================================================================
   Hero "Die Verwandlung"
   Eine Zeitleiste, die am Scrollfortschritt hängt (scrub). Die Bühne klebt
   per CSS (position: sticky), das Skript schreibt nur transform und
   opacity.

   Zeitleiste in Einheiten, eine Einheit je Szene:
     0.00–0.30  Vorlage steht
     0.25–0.75  Abriss: die Vorlage zerfällt
     0.50–1.00  Praxis wischt herein
     k+0.35     Szene k+1 wischt herein (k = 1..N-1)
     N+0.35     Fächer: alle Beispiele treten zurück und fächern sich auf
     bis N+1.6  Halten

   N ist die Zahl der Beispiele im HTML. Ein weiteres Beispiel braucht nur
   ein weiteres .vw__pane, eine Zeile in .vw__roll-in und einen Knopf.

   Der Wisch: das Fenster der neuen Seite fährt von rechts herein, ihr
   Inhalt fährt genau gegenläufig. Der Inhalt steht dadurch still, nur die
   Kante wandert, schräg durch skewX am Fenster und Gegen-Skew am Inhalt.
   ========================================================================== */

(function () {
  'use strict';

  var vw = document.querySelector('.vw');
  if (!vw) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  var screen = vw.querySelector('.vw__screen');
  var panes = [].slice.call(vw.querySelectorAll('.vw__pane'));
  var shell = vw.querySelector('.vw__shell');
  var chrome = vw.querySelector('.vw__chrome');
  var url = vw.querySelector('.vw__url');
  var roll = vw.querySelector('.vw__roll-in');
  var knoepfe = [].slice.call(vw.querySelectorAll('[data-vw-go]'));
  var N = panes.length - 1; /* ohne Vorlage */
  if (!screen || N < 2 || roll.children.length !== N + 2) return;

  vw.classList.add('is-live');

  var ZEILEN = roll.children.length;
  var F = N + 0.35;
  var ENDE = N + 1.6;
  var urls = panes.map(function (p) {
    return p.getAttribute('data-url') || 'www.ihr-betrieb.de/home.html';
  });

  function breite() {
    return screen.offsetWidth || 600;
  }

  var tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

  /* Ausgangslage: alle Beispiele liegen rechts außerhalb. */
  panes.forEach(function (p, i) {
    p.style.zIndex = String(i + 1);
    if (i === 0) return;
    gsap.set(p, { xPercent: 118, skewX: -9 });
    gsap.set(p.firstElementChild, { xPercent: -118, skewX: 9 });
  });

  /* --- Abriss der Vorlage ------------------------------------------------ */
  var teile = panes[0].querySelectorAll('.vz');
  tl.to(
    teile,
    {
      y: function (i) {
        return breite() * (0.35 + (i % 3) * 0.12);
      },
      x: function (i) {
        return (i % 2 ? 1 : -1) * breite() * (0.04 + (i % 4) * 0.025);
      },
      rotation: function (i) {
        return (i % 2 ? 1 : -1) * (6 + (i * 7) % 14);
      },
      opacity: 0,
      ease: 'power2.in',
      duration: 0.5,
      stagger: 0.035
    },
    0.25
  );

  /* --- Wisch je Szene ---------------------------------------------------- */
  function wisch(k, t) {
    var p = panes[k];
    var site = p.firstElementChild;
    tl.to(p, { xPercent: 0, skewX: 0, ease: 'power3.inOut', duration: 0.62 }, t);
    tl.to(site, { xPercent: 0, skewX: 0, ease: 'power3.inOut', duration: 0.62 }, t);
    /* Die alte Seite weicht ein Stück zurück: Tiefe statt Überblendung. */
    tl.to(panes[k - 1], { xPercent: -9, ease: 'power3.inOut', duration: 0.62 }, t);
    var rein = p.querySelectorAll('.vi');
    if (rein.length) {
      tl.from(
        rein,
        {
          x: function () {
            return breite() * 0.07;
          },
          opacity: 0,
          ease: 'power2.out',
          duration: 0.42,
          stagger: 0.035
        },
        t + 0.18
      );
    }
    /* Die Zeile links rollt zur nächsten Branche. */
    tl.to(roll, { yPercent: (-100 / ZEILEN) * k, ease: 'power3.inOut', duration: 0.5 }, t + 0.06);
  }

  wisch(1, 0.5);
  for (var k = 2; k <= N; k++) wisch(k, k - 1 + 0.35);

  /* --- Fächer ------------------------------------------------------------ */
  /* Auf dem Telefon ist das Fenster schmal: enger fächern, sonst ragen die
     äußeren Karten aus dem Bild. */
  var schmal = window.matchMedia('(max-width: 819px)').matches;
  var SPREIZ = schmal ? 11 : 18;
  var KLEIN = schmal ? 0.47 : 0.5;
  tl.set(screen, { className: 'vw__screen is-open' }, F);
  tl.to(panes[0], { autoAlpha: 0, duration: 0.2 }, F);
  if (shell) tl.to(shell, { autoAlpha: 0, scale: 0.96, duration: 0.45, ease: 'power2.out' }, F);
  if (chrome) tl.to(chrome, { autoAlpha: 0, y: -10, duration: 0.35, ease: 'power2.out' }, F);
  var mitte = (N + 1) / 2;
  /* Weniger Karten dürfen weiter auseinander stehen. */
  SPREIZ *= Math.min(1.15, 4 / (N - 1));
  for (var i = 1; i <= N; i++) {
    var d = i - mitte;
    tl.to(
      panes[i],
      {
        xPercent: d * SPREIZ,
        yPercent: Math.abs(d) * 4 - 2,
        rotation: d * 5.5,
        scale: KLEIN,
        borderRadius: 18,
        transformOrigin: '50% 60%',
        ease: 'power3.inOut',
        duration: 0.85
      },
      F + Math.abs(d) * 0.04
    );
  }
  tl.to(roll, { yPercent: (-100 / ZEILEN) * (N + 1), ease: 'power3.inOut', duration: 0.5 }, F + 0.15);
  tl.to({}, { duration: ENDE - tl.duration() });

  /* --- Zustände außerhalb der Zeitleiste: Adresse, Knöpfe ---------------- */
  var szene = -1;
  function setzeSzene(t) {
    var s = 0;
    if (t >= 0.8) s = 1;
    for (var n = 2; n <= N; n++) if (t >= n - 1 + 0.66) s = n;
    if (t >= F + 0.3) s = N + 1;
    if (s === szene) return;
    szene = s;
    if (url) url.textContent = urls[Math.min(s, N)];
    knoepfe.forEach(function (b) {
      var n = +b.getAttribute('data-vw-go');
      b.classList.toggle('is-on', s === N + 1 || n === s);
      b.setAttribute('aria-current', n === s ? 'true' : 'false');
    });
  }

  var st = ScrollTrigger.create({
    trigger: vw,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.6,
    animation: tl,
    invalidateOnRefresh: true
  });
  /* Am Ende der Glättung hängen, nicht am Scrollereignis: sonst steht die
     Adresse eine Szene hinter dem Bild. */
  tl.eventCallback('onUpdate', function () {
    setzeSzene(tl.time());
  });
  setzeSzene(0);

  /* Knöpfe springen an das Ende des jeweiligen Wischs. */
  knoepfe.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.getAttribute('data-vw-go');
      var t = n === 1 ? 1.05 : n - 1 + 1.0;
      var y = st.start + (st.end - st.start) * (t / ENDE);
      if (window.lenis) window.lenis.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  window.__vw = { tl: tl, st: st };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      ScrollTrigger.refresh();
    });
  }
})();
