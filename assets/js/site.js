/* ==========================================================================
   Mathew WebAgency – site.js
   Vanilla JS. GSAP + ScrollTrigger + Lenis sind lokal eingebunden.

   Reihenfolge:
   1. Grundlagen (Header, Menü, Reveals, FAQ)
   2. Signature: "Die Baustelle" – gepinnt und scroll-gescrubbt
   3. Vorher/Nachher-Schieber
   4. Formular
   ========================================================================== */

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';
  var hasST = hasGsap && typeof window.ScrollTrigger !== 'undefined';

  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------------- 1 ---- */

  /* Neu laden und zurück: an dieselbe Stelle. Der Browser merkt sich dafür
     ein Element, und in den klebenden Szenen zeigt es auf die falsche Höhe,
     die Seite sprang nach ganz oben. Deshalb die Höhe selbst merken. */
  function initStelle() {
    if (!('scrollRestoration' in history) || !window.sessionStorage) return;
    history.scrollRestoration = 'manual';
    /* ScrollTrigger setzt sonst beim nächsten Messen wieder auto. */
    if (hasST && ScrollTrigger.clearScrollMemory) ScrollTrigger.clearScrollMemory('manual');
    var ort = 'stelle:' + location.pathname;
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var wieder = nav && (nav.type === 'reload' || nav.type === 'back_forward');
    var y = 0;
    try { y = +sessionStorage.getItem(ort) || 0; } catch (e) {}
    if (wieder && y && (!location.hash || nav.type === 'back_forward')) {
      var hin = function () { window.scrollTo({ top: y, behavior: 'instant' }); };
      hin();
      /* ScrollTrigger misst beim Laden neu und springt dabei nach oben. */
      window.addEventListener('load', function () {
        if (Math.abs(window.scrollY - y) > 4) hin();
      });
    }
    window.addEventListener('pagehide', function () {
      try { sessionStorage.setItem(ort, Math.round(window.scrollY)); } catch (e) {}
    });
  }

  /* Smooth-Scroll nur, wenn Bewegung erlaubt ist. Lenis treibt ScrollTrigger. */
  function initLenis() {
    if (reduced || typeof window.Lenis === 'undefined') return;
    var lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    window.lenis = lenis;
    function raf(t) {
      lenis.raf(t);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    if (hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.lagSmoothing(0);
    }
    /* Anker-Links über Lenis führen, sonst springt es. */
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: -80 });
      });
    });
  }

  /* Header: wird beim Scrollen kompakt, und weiß, ob er über Tinte steht. */
  function initHeader() {
    var hdr = document.querySelector('.hdr');
    if (!hdr) return;
    /* Der Header nimmt die Farbe der Fläche an, über der er gerade steht:
       über dem dunklen Seitenkopf, dunklen Bändern (auch der Zeitleiste im
       Ablauf) und dem Fuß läuft er dunkel, sonst hell. */
    var dunkel = [].slice.call(document.querySelectorAll('.phead, .band--ink:not(.track--papier), .ftr'));

    function onScroll() {
      hdr.classList.toggle('is-stuck', window.scrollY > 24);
      var an = dunkel.some(function (el) {
        var r = el.getBoundingClientRect();
        return r.top <= 56 && r.bottom > 56;
      });
      hdr.classList.toggle('on-dark', an);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initMenu() {
    var burger = document.querySelector('.burger');
    var menu = document.querySelector('.mnav');
    if (!burger || !menu) return;

    function set(open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      menu.classList.toggle('is-open', open);
      /* Der Kopf liegt über der dunklen Menüfläche: Wortmarke und Knopf
         wechseln solange auf helle Schrift. */
      var hdr = document.querySelector('.hdr');
      if (hdr) hdr.classList.toggle('menu-auf', open);
      menu.setAttribute('aria-hidden', String(!open));
      /* aria-hidden allein sperrt nichts: die Links blieben per Tab
         erreichbar, obwohl man sie nicht sieht. */
      menu.inert = !open;
      /* Solange das Menü offen ist, ist der Rest der Seite gesperrt: Tab
         läuft sonst hinter der Fläche in den Inhalt weiter. */
      document.querySelectorAll('main, body > footer').forEach(function (el) {
        el.inert = open;
      });
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function () {
      set(burger.getAttribute('aria-expanded') !== 'true');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        set(false);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || burger.getAttribute('aria-expanded') !== 'true') return;
      set(false);
      /* Der Fokus lag im jetzt gesperrten Menü: zurück auf den Knopf. */
      burger.focus();
    });
  }

  /* Reveals: bewusst schlicht. Der Wow-Moment gehört der Baustelle. */
  function initReveals() {
    var items = document.querySelectorAll('.rev');
    if (!items.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          var d = parseFloat(el.dataset.revDelay || 0);
          el.style.transitionDelay = d + 's';
          el.classList.add('is-revealed');
          io.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
    );
    items.forEach(function (el) {
      io.observe(el);
    });
  }

  /* Kopf-Öffnung: die erste Überschrift der Seite wird gesetzt, Wort für
     Wort unter der eigenen Kante hervor. Läuft beim Laden, nicht beim
     Scrollen – der Besucher soll etwas sehen, bevor er etwas liest.

     Der Screenreader bekommt den Satz am Stück über aria-label; die
     Wort-Container sind für ihn nicht vorhanden. Ohne JS oder bei
     reduzierter Bewegung steht die Überschrift unverändert da. */
  function initHeadOpen() {
    var h = document.querySelector('.hero__h, .phead h1');
    if (!h || reduced || !hasGsap) return;
    /* Neu geladen oder zurückgekommen, schon ein Stück gescrollt: Die
       Überschrift steht dann einfach da, statt mitten in der Szene noch
       einmal aufzugehen. */
    if (window.scrollY > 40) return;

    var text = h.textContent.replace(/\s+/g, ' ').trim();

    /* Zeilen bleiben Zeilen: .claim-b trägt den Widerspruch und muss seinen
       eigenen Umbruch behalten. */
    var lines = [];
    h.childNodes.forEach(function (node) {
      if (node.nodeType === 3) {
        var t = node.textContent.replace(/\s+/g, ' ').trim();
        if (t) lines.push({ text: t, cls: '' });
      } else if (node.nodeType === 1) {
        lines.push({ text: node.textContent.trim(), cls: node.className });
      }
    });
    if (!lines.length) return;

    h.setAttribute('aria-label', text);
    h.innerHTML = '';

    var words = [];
    lines.forEach(function (line) {
      var lineEl = document.createElement('span');
      lineEl.className = 'ko__line ' + line.cls;
      lineEl.setAttribute('aria-hidden', 'true');
      line.text.split(' ').forEach(function (w, i) {
        /* Das Trennzeichen steht zwischen den Masken, nicht in ihnen: nur
           so verwirft der Browser es am Zeilenumbruch, statt die Folgezeile
           einzurücken. */
        if (i > 0) lineEl.appendChild(document.createTextNode(' '));
        var mask = document.createElement('span');
        mask.className = 'ko__mask';
        var inner = document.createElement('span');
        inner.className = 'ko__w';
        inner.textContent = w;
        mask.appendChild(inner);
        lineEl.appendChild(mask);
        words.push(inner);
      });
      h.appendChild(lineEl);
    });

    /* 132 statt 108: die Maske hat unten 0.2em Luft fuer die Unterlaengen,
       das Wort muss vor der Bewegung entsprechend tiefer stehen. */
    gsap.set(words, { yPercent: 132 });

    function lauf() {
      gsap.to(words, {
        yPercent: 0,
        duration: 0.85,
        ease: 'expo.out',
        stagger: 0.055,
        delay: 0.12,
        onComplete: function () {
          /* Zehn Kompositor-Ebenen braucht nach der Bewegung niemand mehr. */
          gsap.set(words, { willChange: 'auto' });
        }
      });
    }

    /* Die Displayschrift bestimmt die Breite jeder Wortmaske. Startet die Bewegung,
       bevor die Schrift da ist, laufen die Masken in Ersatzschrift-Breiten los,
       und beim Schriftwechsel aendert mitten in der Animation jede Maske
       ihre Breite - die Zeile bricht neu um und es ruckelt. Auf localhost
       nie zu sehen (Schrift nach 16 ms da), ueber Mobilfunk regelmaessig.
       Deshalb: erst laufen, wenn die Schrift steht. Der Deckel von 600 ms
       sorgt dafuer, dass eine haengende oder fehlende Schrift die
       Ueberschrift nicht dauerhaft unter der Maske versteckt. */
    if (document.fonts && document.fonts.load) {
      var gestartet = false;
      var los = function () {
        if (gestartet) return;
        gestartet = true;
        lauf();
      };
      document.fonts.load("700 1em 'Mona Sans'").then(los, los);
      setTimeout(los, 600);
    } else {
      lauf();
    }
  }

  /* Dock: auf dem Handy ist der Header-Knopf ausgeblendet. Sobald der Knopf
     im Seitenkopf aus dem Bild ist, erscheint unten einer im Daumenbereich.
     Er tritt zurück, sobald der Schlussaufruf oder die Fußzeile im Bild ist,
     dort steht ohnehin einer. */
  function initDock() {
    var dock = document.querySelector('[data-dock]');
    if (!dock || !('IntersectionObserver' in window)) return;
    var start = document.querySelector('.hero__sign, .phead');
    var ende = document.querySelectorAll('.finale, .ftr');
    var vorbei = false;
    var amEnde = 0;

    function setze() {
      var an = vorbei && amEnde === 0;
      dock.classList.toggle('is-on', an);
      dock.inert = !an;
      /* WhatsApp und Assistent warten am Handy, bis der Kopf vorbei ist. */
      document.documentElement.classList.toggle('kopf-im-bild', !!start && !vorbei);
    }
    if (start) {
      new IntersectionObserver(function (e) {
        /* "vorbei" heißt: oben aus dem Bild, nicht noch unterhalb. */
        vorbei = !e[0].isIntersecting && e[0].boundingClientRect.top < 0;
        setze();
      }).observe(start);
    }
    var sichtbar = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) sichtbar.add(e.target);
        else sichtbar.delete(e.target);
      });
      amEnde = sichtbar.size;
      setze();
    });
    ende.forEach(function (el) {
      io.observe(el);
    });
  }

  /* Nur eine FAQ-Antwort gleichzeitig offen halten. */
  function initFaq() {
    var all = document.querySelectorAll('.faq details');
    all.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        all.forEach(function (o) {
          if (o !== d) o.open = false;
        });
      });
    });
  }

  /* ---------------------------------------------------------------- 2 ---- */
  /* SIGNATURE – "Die Baustelle"
     Eine Baukastenseite wird beim Scrollen abgerissen und neu gebaut.
     Echtes Scrubbing: die Timeline hängt am Scrollfortschritt, nicht an
     einem Timer, damit das Tempo dem Nutzer gehört.

     Phasen:
       0.00–0.18  Bestand – die alte Seite steht, Cookie-Wand verdeckt sie
       0.18–0.44  Abriss  – Elemente fliegen gestaffelt heraus
       0.44–0.52  Bauline – grüner Strich wischt durchs Bild
       0.52–0.86  Aufbau  – Raster, Headline, Bildfeld, Button, Handy
       0.86–1.00  Fertig  – Kennwerte setzen sich, Rahmen atmet aus
  */
  /* Die Buehne der Baustelle misst sich selbst.

     Der Rahmen ist breitengesteuert (siehe .rb__frame im CSS), damit sich
     alle Browser gleich verhalten - Safari leitet bei width: auto die
     Breite eines Flex-Kindes nicht aus dem Seitenverhaeltnis ab und
     schrumpfte den Rahmen auf 250px. Breitengesteuert kann er dafuer auf
     flachen Fenstern zu hoch werden. Wie hoch er hoechstens sein darf,
     laesst sich in CSS nicht ausdruecken: es ist die Buehnenhoehe minus
     Kopf, minus Abstaende, und der Kopf bricht je nach Breite anders um.
     Also wird gemessen statt gerechnet. */
  /* Die Spur auf schmalen Schirmen.

     Am Rechner laeuft die Ablaufseite ueber eine gepinnte Buehne. Die
     braucht Breite fuer Schiene und Tafel nebeneinander, weshalb auf dem
     Telefon die ruhige Liste uebernimmt - und damit lief die Seite dort
     ganz ohne Bewegung. Statt die Buehne zu erzwingen (gepinntes Scrollen
     ist auf mobilem Safari heikel) zeichnet sich hier eine senkrechte
     Linie durch die Liste, und jede Phase setzt sich beim Erreichen.

     Bewusst ohne ScrollTrigger: die Ablaufseite laedt GSAP zwar, aber
     diese Spur soll auch dann laufen, wenn die gepinnte Fassung nicht
     greift. Ein Scroll-Horcher mit requestAnimationFrame reicht. */
  function initStepTrail() {
    var liste = document.querySelector('.track__static .steps');
    if (!liste) return;
    var schritte = [].slice.call(liste.querySelectorAll('.step'));
    if (!schritte.length) return;

    /* Auf schmalen Schirmen bekommt jeder Schritt sein eigenes Bild. */
    var vorbild = document.querySelector('.track__stage .bau');
    if (vorbild) {
      schritte.forEach(function (el, i) {
        var bild = vorbild.cloneNode(true), text = bild.querySelector('figcaption');
        bild.setAttribute('data-phase', i + 1);
        if (i !== 1 && text) text.remove();
        el.querySelector('.step__body').appendChild(bild);
      });
    }

    var grund = document.createElement('span');
    grund.className = 'steps__base';
    grund.setAttribute('aria-hidden', 'true');
    var linie = document.createElement('span');
    linie.className = 'steps__draw';
    linie.setAttribute('aria-hidden', 'true');
    liste.appendChild(grund);
    liste.appendChild(linie);

    if (reduced) {
      schritte.forEach(function (el) {
        el.classList.add('is-on');
      });
      return;
    }

    var wartet = false;

    function zeichne() {
      wartet = false;
      var r = liste.getBoundingClientRect();
      if (!r.height) return;
      /* Die Linie folgt einem Punkt bei 55 Prozent der Bildhoehe: dort
         landet beim Scrollen das, was man gerade liest. */
      var marke = window.innerHeight * 0.55;
      var p = (marke - r.top) / r.height;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      linie.style.transform = 'scaleY(' + p + ')';

      var an = 0;
      schritte.forEach(function (el) {
        var er = el.getBoundingClientRect();
        el.classList.toggle('is-on', er.top < marke);
        if (er.top < marke) an++;
      });
    }

    function beiScroll() {
      if (wartet) return;
      wartet = true;
      requestAnimationFrame(zeichne);
    }

    window.addEventListener('scroll', beiScroll, { passive: true });
    window.addEventListener('resize', beiScroll, { passive: true });
    zeichne();
  }

  /* Die Frage an die KI-Suche: Frage, kurze Pause, Antwort. Einmal, wenn
     sie ins Bild kommt. Ohne Skript steht alles gleich da. */
  function initKi() {
    var ki = document.querySelector('[data-ki]');
    if (!ki || reduced || !('IntersectionObserver' in window)) return;
    ki.classList.add('ist-wartend');
    new IntersectionObserver(function (e, io) {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      ki.classList.add('ist-an');
    }, { threshold: 0.45 }).observe(ki);
  }

  function initStageFit() {
    var feld = document.querySelector('.rb__field');
    if (!feld) return;
    var stapel = feld.querySelector('.rb__stack');
    if (!stapel) return;

    function passe() {
      /* Gilt in jeder Ansicht. Das CSS waehlt nur das Verhaeltnis - quer am
         Rechner, hochkant auf dem Telefon -, die Grenze ist immer die
         gemessene freie Hoehe. */
      var hoehe = feld.clientHeight;
      if (!hoehe) return;
      stapel.style.setProperty('--rb-max', hoehe + 'px');
    }

    passe();
    window.addEventListener('resize', passe, { passive: true });
    window.addEventListener('orientationchange', passe);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(passe);
    }
  }

  /* ÜBERGABE – der Hero-Satz wird zur Überschrift der Baustelle.
     Beim ersten Scrollen löst sich die grüne Zeile "Deine Website sollte es
     auch sein." vom Hero, schrumpft und fährt an die Stelle, an der die
     Baustelle ihre Überschrift trägt. Gleichzeitig kommt der Browserrahmen
     von unten herauf. Hero und Baustelle sind so eine Bewegung.

     Technik: ein fest liegendes Doppel der Zeile (aria-hidden). Beide
     Endpunkte stehen fest – die Zeile im Hero bei Scroll 0 und die h2 in
     der klebenden Bühne –, deshalb genügt Messen beim Laden und bei jedem
     Refresh. Pro Bild wird nur transform und opacity geschrieben.

     Die Umbrüche von Start- und Zielzeile können auf schmalen Schirmen
     auseinanderliegen. Die letzten zwölf Prozent blenden deshalb vom Doppel
     zur echten h2 über, statt hart zu tauschen. */
  function initHandOff() {
    var src = document.querySelector('.hero__h .claim-b');
    var rb = document.querySelector('.rb');
    var stage = rb && rb.querySelector('.rb__stage');
    var dst = stage && stage.querySelector('.rb__title');
    var stack = rb && rb.querySelector('.rb__stack');
    if (!src || !dst || reduced || !hasST) return;

    /* Der übrige Kopf der Baustelle (Hinweis, Status, Kommentar) erscheint
       erst mit der Landung. Vorher stünden seine Bruchstücke ohne
       Überschrift unter dem Hero-Knopf. */
    var kopfRest = rb.querySelectorAll('.rb__disclaimer, .rb__side');

    var ghost = document.createElement('div');
    ghost.className = 'hero__h handoff';
    ghost.setAttribute('aria-hidden', 'true');
    var line = document.createElement('span');
    line.className = 'claim-b';
    line.textContent = src.textContent.replace(/\s+/g, ' ').trim();
    ghost.appendChild(line);
    document.body.appendChild(ghost);

    var m = null;
    function miss() {
      var r = src.getBoundingClientRect();
      var d = dst.getBoundingClientRect();
      var st = stage.getBoundingClientRect();
      var fs = parseFloat(getComputedStyle(src).fontSize) || 1;
      var fd = parseFloat(getComputedStyle(dst).fontSize) || fs;
      var k = fd / fs;
      ghost.style.width = r.width + 'px';
      /* Das Ziel bekommt die skalierte Breite der Startzeile. Dann bricht
         es an denselben Stellen um wie das Doppel im Flug, und die Landung
         deckt sich Buchstabe für Buchstabe. */
      dst.style.maxWidth = 'none';
      dst.style.width = r.width * k + 'px';
      var ende = rb.getBoundingClientRect().top + window.scrollY;
      m = {
        x0: r.left,
        y0: r.top + window.scrollY,
        x1: d.left,
        /* Beide Endpunkte in Seitenkoordinaten: bis die Bühne klebt, liegt
           die h2 an fester Stelle im Dokument. So folgt das Doppel dem
           echten Ziel, statt auf eine Stelle zu zielen, die erst am Ende
           der Strecke erreicht wird. */
        y1: ende + (d.top - st.top),
        park: d.top - st.top, /* Lage der h2, wenn die Bühne klebt */
        k: k,
        ende: ende
      };
    }

    function glatt(t) {
      /* ease-in-out: die Zeile löst sich ruhig, fährt, setzt ruhig auf */
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    var zustand = '';
    function setze(p) {
      if (!m) return;
      var z = p <= 0 ? 'start' : p >= 1 ? 'ziel' : 'flug';
      if (z !== zustand) {
        zustand = z;
        src.style.visibility = z === 'start' ? '' : 'hidden';
        ghost.style.visibility = z === 'flug' ? 'visible' : 'hidden';
      }
      var kopf = Math.min(1, Math.max(0, (p - 0.82) / 0.18));
      for (var i = 0; i < kopfRest.length; i++) {
        kopfRest[i].style.opacity = z === 'ziel' ? '' : String(kopf);
      }
      var e = glatt(Math.min(1, Math.max(0, p)));
      var x = m.x0 + (m.x1 - m.x0) * e;
      /* Die Zeile fährt zuerst ganz normal mit der Seite nach oben. Unter
         dem Header bleibt sie stehen und schrumpft, der Rest des Hero
         scrollt unter ihrem Leinenstreifen weg, so wie unter einem
         Header. Kommt die Bühne der Baustelle oben an, liegt ihre
         Überschrift genau dort. Nichts wird ausgeblendet: der Knopf im
         Hero bleibt sichtbar, bis er von selbst aus dem Bild scrollt. */
      var y = Math.max(m.y0 - window.scrollY, m.park);
      var k = 1 + (m.k - 1) * e;
      var ueber = Math.min(1, Math.max(0, (p - 0.92) / 0.08));
      ghost.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + k + ')';
      ghost.style.opacity = String(1 - ueber);
      dst.style.opacity = z === 'start' ? '0' : String(ueber);
    }

    miss();
    setze(0);

    ScrollTrigger.create({
      start: 0,
      end: function () {
        return m ? m.ende : 1;
      },
      scrub: true,
      invalidateOnRefresh: true,
      onRefreshInit: function () {
        /* Messen im Ruhezustand: Doppel weg, beide Zeilen an ihrem Platz. */
        src.style.visibility = '';
        dst.style.opacity = '';
        dst.style.width = '';
        dst.style.maxWidth = '';
        for (var i = 0; i < kopfRest.length; i++) kopfRest[i].style.opacity = '';
        zustand = '';
      },
      onRefresh: function (self) {
        miss();
        setze(self.progress);
      },
      onUpdate: function (self) {
        setze(self.progress);
      }
    });

    /* Der Rahmen kommt der Zeile entgegen. */
    if (stack) {
      gsap.fromTo(
        stack,
        { y: 90, scale: 0.94 },
        {
          y: 0,
          scale: 1,
          ease: 'power2.out',
          scrollTrigger: {
            start: 0,
            end: function () {
              return m ? m.ende : 1;
            },
            scrub: 0.4,
            invalidateOnRefresh: true
          }
        }
      );
    }
  }

  function initRebuild() {
    var rb = document.querySelector('.rb');
    if (!rb || reduced || !hasST) return;

    var frame = rb.querySelector('.rb__frame');
    var grid = rb.querySelector('.rb__grid');
    var sweep = rb.querySelector('.rb__sweep');
    var old = rb.querySelector('.old');
    var neu = rb.querySelector('.new');
    var phone = rb.querySelector('.rb__phone');
    var state = rb.querySelector('.rb__state');
    var stateTxt = state && state.querySelector('.rb__label');
    var caption = rb.querySelector('.rb__caption');
    var url = rb.querySelector('.rb__url');

    if (!frame || !old || !neu) return;

    /* Textstände: der Rahmen kommentiert sich selbst. */
    var beats = [
      {
        at: 0,
        phase: 'alt',
        label: 'Bestand',
        url: 'www.tischlerei-brinkmann.de/start.htm',
        title: 'Eine Tischlerei, die keiner findet.',
        text: 'Brinkmann baut Einbauschränke nach Maß. Die Seite sagt „Herzlich Willkommen“, führt ein Gästebuch im Menü und stellt eine Cookie-Wand über den halben Inhalt.'
      },
      {
        at: 0.22,
        phase: 'abriss',
        label: 'Abriss',
        url: 'www.tischlerei-brinkmann.de/start.htm',
        title: 'Alles raus, was keine Anfrage bringt.',
        text: 'Blindtext, Zierrat, Besucherzähler. Es bleibt nur, wonach ein Kunde tatsächlich sucht: was der Betrieb macht, wie es aussieht, und wie man einen Termin bekommt.'
      },
      {
        at: 0.52,
        phase: 'neu',
        label: 'Aufbau',
        url: 'tischlerei-brinkmann.de',
        title: 'Erst die Aussage, dann alles andere.',
        text: '„Möbel nach Maß. Aus einer Werkstatt.“ steht in der ersten Zeile. Daneben die Arbeit selbst, darunter ein Satz, der erklärt, wofür man Brinkmann holt.'
      },
      {
        at: 0.88,
        phase: 'neu',
        label: 'Fertig',
        url: 'tischlerei-brinkmann.de',
        title: 'Ein Weg. Auf jedem Gerät derselbe.',
        cta: 'So eine Seite für deinen Betrieb? Erstgespräch anfragen',
        text: 'Ein Ziel pro Seite, lesbar auf dem Handy in der Werkstatt. Was Brinkmann kann, sieht man jetzt in der ersten Sekunde – nicht erst im dritten Klick.'
      }
    ];

    var current = -1;
    function paintBeat(p) {
      var i = 0;
      for (var k = 0; k < beats.length; k++) if (p >= beats[k].at) i = k;
      if (i === current) return;
      current = i;
      var b = beats[i];
      if (state) state.dataset.phase = b.phase;
      if (stateTxt) stateTxt.textContent = b.label;
      if (url) url.textContent = b.url;
      if (caption) {
        /* Der Einblender läuft per CSS-Animation: durch das Neusetzen von
           innerHTML startet sie von selbst neu und hängt nicht am
           GSAP-Ticker (der in Hintergrund-Tabs pausiert). */
        caption.innerHTML =
          '<strong>' + b.title + '</strong><p>' + b.text + '</p>' +
          (b.cta
            ? '<a class="btn rb__cta" href="/kontakt.html">' + b.cta +
              ' <span class="btn__arrow" aria-hidden="true"><svg class="pfeil" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7h10v10M7 17 17 7"/></svg></span></a>'
            : '');
      }
    }

    /* Bausteine der alten Seite, gestaffelt nach "Reißfolge". */
    var oldBar = old.querySelector('.old__bar');
    var oldTitle = old.querySelector('.old__title');
    var oldLines = old.querySelectorAll('.old__lines i');
    var oldPhoto = old.querySelector('.old__photo');
    var oldBtn = old.querySelector('.old__btn');
    var oldCounter = old.querySelector('.old__counter');
    var oldCookie = old.querySelector('.old__cookie');

    var newBar = neu.querySelector('.new__bar');
    var newHParts = neu.querySelectorAll('.new__h > *');
    var newImg = neu.querySelector('.new__img');
    var newPhoto = neu.querySelector('.new__photo');
    var newCopy = neu.querySelector('.new__copy');
    var newCta = neu.querySelector('.new__cta');
    var newStrip = neu.querySelectorAll('.new__strip span');

    /* Die neue Seite liegt von Anfang an fertig da, nur abgeschnitten. Sie
       wird von der Bauline freigelegt, nicht eingeblendet – deshalb clipPath
       statt opacity. */
    gsap.set(neu, { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)' });
    gsap.set(grid, { opacity: 0 });
    /* Die Kopfleiste steht schon, bevor die Bauline kommt: sie ist Teil
       dessen, was freigelegt wird, nicht Teil des Aufbaus. Sonst legt der
       Wischer eine leere Fläche frei und übergibt nichts. */
    gsap.set(newBar, { opacity: 1, y: 0 });
    gsap.set([newHParts, newCopy, newStrip], { opacity: 0, y: 14 });
    if (newPhoto) gsap.set(newPhoto, { scale: 1.22, yPercent: 6 });
    gsap.set(newImg, { clipPath: 'inset(0% 0% 100% 0%)' });
    /* Nichts entsteht aus dem Nichts: 0.92 statt 0.5, sonst springt der
       Knopf aus einem Punkt auf. */
    gsap.set(newCta, { opacity: 0, scale: 0.92 });
    if (phone) gsap.set(phone, { opacity: 0, x: 90, rotate: 6 });

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: rb,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.7,
        /* Kein GSAP-Pin: die Bühne klebt per CSS (position: sticky).
           Das funktioniert auch ohne JS und spart eine fixierte Ebene. */
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          paintBeat(self.progress);
        }
      }
    });

    /* --- Bestand: leichtes Heranfahren, der Raum kippt kaum merklich --- */
    tl.to(frame, { scale: 1.015, duration: 0.18 }, 0).to(
      frame,
      { rotateY: -7, rotateX: 3, duration: 0.26 },
      0.16
    );

    /* --- Abriss: nichts blendet aus, alles fällt. Die Unschärfe wächst
           mit der Fallgeschwindigkeit, der Schatten mit der Fallhöhe. --- */
    tl.to(
      oldCookie,
      {
        y: 130,
        rotate: 5,
        opacity: 0,
        filter: 'blur(7px)',
        duration: 0.09,
        ease: 'power2.in'
      },
      0.18
    )
      .to(oldCounter, { opacity: 0, scale: 0.7, duration: 0.06 }, 0.2)
      .to(
        oldLines,
        {
          opacity: 0,
          x: function (i) {
            return (i % 2 ? -1 : 1) * (60 + i * 16);
          },
          y: function (i) {
            return 30 + i * 9;
          },
          rotate: function (i) {
            return (i % 2 ? -1 : 1) * (5 + i);
          },
          scaleX: 0.3,
          filter: 'blur(4px)',
          duration: 0.16,
          stagger: { each: 0.007, from: 'end' },
          ease: 'power2.in'
        },
        0.21
      )
      .to(
        oldPhoto,
        {
          y: 150,
          rotate: -14,
          scale: 0.86,
          opacity: 0,
          filter: 'blur(8px)',
          duration: 0.15,
          ease: 'power2.in'
        },
        0.25
      )
      .to(
        oldBtn,
        {
          y: 110,
          rotate: 9,
          opacity: 0,
          filter: 'blur(5px)',
          duration: 0.12,
          ease: 'power2.in'
        },
        0.27
      )
      .to(
        oldBar,
        {
          y: -80,
          rotate: -3,
          opacity: 0,
          filter: 'blur(5px)',
          duration: 0.12,
          ease: 'power2.in'
        },
        0.29
      )
      .to(
        oldTitle,
        {
          y: 90,
          scale: 0.8,
          opacity: 0,
          filter: 'blur(10px)',
          duration: 0.14,
          ease: 'power2.in'
        },
        0.31
      )
      .to(old, { opacity: 0, duration: 0.05 }, 0.43);

    /* --- Bauline: die Kante läuft durch, und hinter ihr liegt die neue
           Seite frei. Freilegen und Durchlauf teilen sich exakt dasselbe
           Zeitfenster – sonst löst sich die Kante vom Ergebnis. --- */
    tl.set(sweep, { opacity: 1, left: '-3%' }, 0.44)
      .to(sweep, { left: '103%', duration: 0.1, ease: 'power1.inOut' }, 0.44)
      .to(
        neu,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.1,
          ease: 'power1.inOut'
        },
        0.44
      )
      .to(sweep, { opacity: 0, duration: 0.02 }, 0.54)
      /* Bauraster blitzt auf und verschwindet wieder */
      .to(grid, { opacity: 1, duration: 0.05 }, 0.45)
      .to(grid, { opacity: 0, duration: 0.12 }, 0.66);

    /* --- Aufbau: von oben nach unten, wie ein echtes Layout ---------- */
    /* Die Headline wird gesetzt, nicht eingeblendet: jede Zeile kommt
       in Leserichtung unter ihrer eigenen Kante hervor. */
    tl.fromTo(
        newHParts,
        { clipPath: 'inset(0% 100% 0% 0%)' },
        {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.11,
          stagger: 0.05,
          ease: 'power2.out'
        },
        0.57
      )
      /* Der Moment, auf den die ganze Baustelle zuläuft: wo die alte Seite
         "BILD FOLGT" stehen hatte, zieht sich jetzt die Arbeit selbst auf.
         Der Ausschnitt öffnet sich von oben, das Foto sitzt dabei noch nah
         und setzt sich über eine längere Strecke auf seinen Platz, wie eine
         Kamera, die zurückfährt. */
      .to(
        newImg,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.14,
          ease: 'power3.out'
        },
        0.6
      )
      .to(
        newCta,
        { opacity: 1, scale: 1, duration: 0.1, ease: 'power3.out' },
        0.78
      );

    if (newPhoto) {
      tl.to(
        newPhoto,
        { scale: 1, yPercent: 0, duration: 0.3, ease: 'power2.out' },
        0.6
      );
    }

    if (phone) {
      tl.to(
        phone,
        { opacity: 1, x: 0, rotate: 0, duration: 0.12, ease: 'power3.out' },
        0.76
      );
    }

    /* --- Landung: der Raum stellt sich gerade, der Schatten setzt sich.
           Das ist der Moment, in dem etwas fertig wird. --- */
    tl.to(newCopy, { opacity: 1, y: 0, duration: 0.07 }, 0.84)
      .to(newStrip, { opacity: 1, y: 0, duration: 0.07, stagger: 0.02 }, 0.88)
      .to(
        frame,
        {
          scale: 1,
          rotateY: 0,
          rotateX: 0,
          duration: 0.12,
          ease: 'power2.out'
        },
        0.88
      )
      .to(
        frame,
        {
          boxShadow: '0 46px 90px -34px rgba(30, 39, 24, 0.66)',
          duration: 0.07
        },
        0.9
      )
      .to(
        frame,
        {
          boxShadow: '0 24px 60px -30px rgba(30, 39, 24, 0.4)',
          duration: 0.08
        },
        0.97
      );

    /* Für Tests: erlaubt es, die Timeline von außen abzuspielen. */
    window.__rb = tl;

    paintBeat(0);
  }

  /* ------------------------------------------------------------- 2b ---- */
  /* SIGNATURE (Ablauf) – "Die Spur"
     Die Linie zieht sich am Scrollfortschritt durch fünf Knoten. Anders als
     bei der Baustelle gibt es keine Timeline: der Fortschritt schaltet nur
     zwischen fünf Zuständen, und die Übergänge gehören dem CSS. Das hält
     die Sache billig und macht sie unterbrechungsfest. */
  function initTrack() {
    var track = document.querySelector('.track');
    if (!track || reduced || !hasST) return;
    /* Unter 820px zeigt das CSS die ruhige Liste – dann gibt es keine
       Bühne zu steuern. */
    if (window.matchMedia('(max-width: 819px)').matches) return;

    var draw = track.querySelector('.rail__draw');
    var nodes = track.querySelectorAll('.rail__node');
    var panels = track.querySelectorAll('.tp');
    if (!draw || !nodes.length || nodes.length !== panels.length) return;

    var count = nodes.length;

    /* Ab hier übernimmt das Skript: erst jetzt darf die Bühne die ruhige
       Liste ablösen. */
    track.classList.add('is-live');

    var bau = track.querySelector('.bau');

    var current = -1;
    function activate(i) {
      if (i === current) return;
      current = i;
      nodes.forEach(function (n, k) {
        n.classList.toggle('is-on', k === i);
        n.classList.toggle('is-done', k < i);
      });
      panels.forEach(function (p, k) {
        p.classList.toggle('is-on', k === i);
      });
      if (bau) bau.setAttribute('data-phase', i + 1);
    }

    ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: function (self) {
        var p = self.progress;
        draw.style.transform = 'scaleX(' + p + ')';
        /* Der letzte Knoten soll erreicht sein, bevor die Sektion endet –
           sonst steht Phase 05 nur einen Wimpernschlag. */
        var i = Math.min(count - 1, Math.floor(p * count * 1.08));
        activate(i);
      }
    });

    activate(0);
  }

  /* ---------------------------------------------------------------- 3 ---- */

  function initBeforeAfter() {
    document.querySelectorAll('.ba').forEach(function (ba) {
      var after = ba.querySelector('.ba__after');
      var handle = ba.querySelector('.ba__handle');
      var range = ba.querySelector('.ba__range');
      if (!after || !range) return;

      function apply(v) {
        after.style.clipPath = 'inset(0 0 0 ' + v + '%)';
        if (handle) handle.style.left = v + '%';
      }
      range.addEventListener('input', function () {
        apply(range.value);
      });
      apply(range.value);
    });
  }

  /* ---------------------------------------------------------------- 4 ---- */

  /* Das Formular sendet ueber fetch, damit der Absender auf der Seite
     bleibt und die Bestaetigung dort steht, wo er gerade geschrieben hat –
     statt auf einer fremden Danke-Seite zu landen und zurueckfinden zu
     muessen. Ohne JS bleibt der normale POST als Rueckfallebene bestehen;
     dann uebernimmt der Anbieter die Bestaetigung. */
  function initForm() {
    var form = document.querySelector('.form');
    if (!form) return;
    var status = form.querySelector('.form__status');
    var submit = form.querySelector('button[type="submit"]');
    var busy = false;

    function say(state, text) {
      if (!status) return;
      status.dataset.state = state;
      status.textContent = text;
    }

    var DIREKT =
      'Schreib uns bitte direkt: info@mathew-webagency.de oder +49 179 2382 180.';

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        document.documentElement.classList.toggle('form-im-bild', e[0].isIntersecting);
      }).observe(form);
    }

    /* Fehler stehen am Feld, nicht nur in der Blase des Browsers. */
    form.noValidate = true;
    var felder = form.querySelectorAll('input[required], textarea[required]');
    var TEXTE = {
      name: 'Bitte trag deinen Namen ein.',
      email: 'Bitte trag eine gültige E-Mail-Adresse ein.',
      nachricht: 'Bitte schreib kurz, worum es geht.',
      datenschutz: 'Bitte stimm der Datenschutzerklärung zu.'
    };
    function pruefe(f) {
      var id = 'fehler-' + f.name, p = document.getElementById(id), gut = f.checkValidity();
      if (gut) {
        f.removeAttribute('aria-invalid');
        f.removeAttribute('aria-describedby');
        if (p) p.remove();
      } else if (!p) {
        f.setAttribute('aria-invalid', 'true');
        f.setAttribute('aria-describedby', id);
        p = document.createElement('p');
        p.className = 'field__fehler';
        p.id = id;
        p.textContent = TEXTE[f.name] || 'Bitte ausfüllen.';
        f.closest('label').insertAdjacentElement('afterend', p);
      }
      return gut;
    }
    felder.forEach(function (f) {
      f.addEventListener('input', function () {
        if (f.hasAttribute('aria-invalid')) pruefe(f);
      });
    });

    form.addEventListener('submit', function (e) {
      var falsch = Array.prototype.filter.call(felder, function (f) { return !pruefe(f); });
      if (falsch.length) {
        e.preventDefault();
        falsch[0].focus();
        return;
      }
      /* Honeypot: Bots füllen Felder, die Menschen nicht sehen. */
      var hp = form.querySelector('.hp input');
      if (hp && hp.value) {
        e.preventDefault();
        return;
      }

      /* Ohne echten Endpoint nicht ins Leere senden. */
      var action = form.getAttribute('action') || '';
      if (!action || action.indexOf('DEIN-FORMSPREE-ENDPOINT') !== -1) {
        e.preventDefault();
        say(
          'err',
          'Das Formular ist noch nicht angeschlossen. ' + DIREKT
        );
        return;
      }

      /* Ohne fetch laeuft der gewoehnliche POST weiter. */
      if (!window.fetch) {
        say('', 'Wird gesendet …');
        return;
      }

      e.preventDefault();
      if (busy) return;
      busy = true;
      if (submit) submit.disabled = true;
      say('', 'Wird gesendet …');

      fetch(action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      })
        .then(function (res) {
          if (!res.ok) throw new Error(String(res.status));
          form.reset();
          say(
            'ok',
            'Angekommen. Wir melden uns innerhalb von 24 Stunden mit einem Terminvorschlag.'
          );
        })
        .catch(function () {
          /* Der Absender hat gerade Zeit investiert - er darf nicht mit
             einer Fehlermeldung allein dastehen. Deshalb steht der Weg,
             der sicher funktioniert, in derselben Zeile. */
          say('err', 'Das hat nicht geklappt. ' + DIREKT);
        })
        .then(function () {
          busy = false;
          if (submit) submit.disabled = false;
        });
    });
  }

  /* Moos im Seitenkopf der Unterseiten: die Punkte leuchten rund um den
     Zeiger auf. Nur Mausgeräte, nur mit erlaubter Bewegung. Ein Schreiben
     pro Bild. */
  function initPheadMoos() {
    /* Gilt für den Seitenkopf und jedes Band: die Fläche unter dem Zeiger
       bekommt --mx/--my, die anderen verlieren sie. */
    if (reduced || !window.matchMedia('(hover: hover)').matches) return;
    var flaeche = null, x = 0, y = 0, offen = false;
    function setze() {
      offen = false;
      if (!flaeche) return;
      flaeche.style.setProperty('--mx', x + 'px');
      flaeche.style.setProperty('--my', y + 'px');
    }
    document.addEventListener(
      'pointermove',
      function (e) {
        var el = e.target.closest ? e.target.closest('.phead, .band, .track, .ftr') : null;
        if (el !== flaeche) {
          if (flaeche) {
            flaeche.style.removeProperty('--mx');
            flaeche.style.removeProperty('--my');
          }
          flaeche = el;
        }
        if (!flaeche) return;
        var r = flaeche.getBoundingClientRect();
        x = e.clientX - r.left;
        y = e.clientY - r.top;
        if (!offen) {
          offen = true;
          requestAnimationFrame(setze);
        }
      },
      { passive: true }
    );
  }

  /* Copyright-Jahr: stellt sich zum Jahreswechsel von selbst um. Im HTML
     steht das Jahr als Rückfall, falls das Skript nicht läuft. */
  function initJahr() {
    var jahr = String(new Date().getFullYear());
    document.querySelectorAll('[data-jahr]').forEach(function (el) {
      el.textContent = jahr;
    });
  }

  /* ------------------------------------------------------------ Start ---- */

  function boot() {
    /* Zuerst, damit ein Fehler weiter unten das Jahr nicht aufhält. */
    initJahr();
    initStelle();
    initPheadMoos();
    initLenis();
    initHeader();
    initMenu();
    initHeadOpen();
    initReveals();
    initFaq();
    initDock();
    initBeforeAfter();
    initForm();
    initStageFit();
    initStepTrail();
    initKi();
    initRebuild();
    initHandOff();
    initTrack();
    /* Nach dem Laden der Schriften verschieben sich Höhen. */
    if (document.fonts && hasST) {
      document.fonts.ready.then(function () {
        ScrollTrigger.refresh();
      });
    }
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
