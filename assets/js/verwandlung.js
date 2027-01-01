/* ==========================================================================
   Hero "Die Verwandlung"
   Eine Zeitleiste, die am Scrollfortschritt hängt (scrub). Die Bühne klebt
   per CSS (position: sticky), das Skript schreibt nur transform und
   opacity, das Moospolster zeichnet auf ein Canvas.

   Zeitleiste in Einheiten (N = Zahl der Beispiele im HTML), nach dem
   Vorlauf V: das Moospolster löst sich auf, dann verweilt jede Seite D
   Einheiten. In dieser Zeit treibt der Scroll ihren Film. Bei start(k)
   wischt Seite k herein, bei F fächern sich alle auf.

   Ein weiteres Beispiel braucht nur ein weiteres .vw__pane, eine Zeile in
   .vw__roll-in und einen Knopf. Das Skript zählt selbst.

   Der Wisch: das Fenster der neuen Seite fährt von rechts herein, ihr
   Inhalt fährt genau gegenläufig. Der Inhalt steht dadurch still, nur die
   Kante wandert, schräg durch skewX am Fenster und Gegen-Skew am Inhalt.
   ========================================================================== */

(function () {
  'use strict';

  var vw = document.querySelector('.vw');
  if (!vw) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || vw.getAttribute('data-ruhig') || typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  var screen = vw.querySelector('.vw__screen');
  var panes = [].slice.call(vw.querySelectorAll('.vw__pane'));
  var shell = vw.querySelector('.vw__shell');
  var chrome = vw.querySelector('.vw__chrome');
  var url = vw.querySelector('.vw__url');
  var roll = vw.querySelector('.vw__roll-in');
  var canvas = vw.querySelector('.vw__cover');
  var knoepfe = [].slice.call(vw.querySelectorAll('[data-vw-go]'));
  var N = panes.length;
  if (!screen || N < 2 || !roll || roll.children.length !== N + 2) return;

  vw.classList.add('is-live');
  vw.setAttribute('data-bereit', '1');

  var ZEILEN = roll.children.length;
  var schmal = window.matchMedia('(max-width: 819px)').matches;
  /* Auf dem Telefon steht zuerst nur die Überschrift groß im Bild. Die
     ersten Scrollmeter verkleinern sie und holen das Fenster groß herein;
     alles danach rückt um diesen Vorlauf V nach hinten. */
  var V = 0.7;
  /* Verweilen je Seite: so lange treibt der Scroll ihren Film. */
  var D = 1.25, WISCH = 0.62;
  function start(k) {
    return V + 0.85 + D + (k - 1) * (WISCH + D);
  }
  var F = start(N);
  var ENDE = F + 1.25;
  var START_URL = 'www.dein-betrieb.de';
  var urls = panes.map(function (p) {
    return p.getAttribute('data-url') || START_URL;
  });
  var touch = window.matchMedia('(hover: none)').matches;

  function breite() {
    return screen.offsetWidth || 600;
  }

  /* ======================================================================
     Das Moospolster
     Ein Raster aus Punkten auf dunklem Moos. Farbe und Größe folgen einem
     weichen Rauschen, dadurch bilden sich Büschel wie bei echtem Moos;
     vereinzelt sitzt ein heller Punkt in Flechtengrün dazwischen.
     Jede Zelle hat einen Wert v von 0 (zu) bis 1 (offen). Offen heißt:
     Quadrat und Punkt schrumpfen auf null, darunter liegt die Website.
     v kommt aus zwei Quellen: dem Zeiger (heilt nach kurzer Zeit wieder
     zu) und dem Scrollen (löst das Polster von der Mitte her ganz auf).
     ====================================================================== */
  var moos = (function () {
    if (!canvas || !canvas.getContext || typeof Path2D === 'undefined') return null;
    var ctx = canvas.getContext('2d');
    var GRUND = '#22301c';
    var FARBEN = ['#1d2817', '#2a3a22', '#34492a', '#3f5a30', '#4d6c37', '#5f8040'];
    var FLECHTE = '#c9d56e';

    var w = 0, h = 0, dpr = 1, zelle = 13, spalten = 0, zeilen = 0;
    var groesse, farbe, schwelle, pv;
    var scrollP = 0;
    var laeuft = false;
    var zuletzt = 0;
    var aus = false;

    /* Kleines, festes Zufallsnetz, weich interpoliert: genug für Büschel. */
    function zufall(i) {
      var x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    }
    function rauschen(x, y) {
      var xi = Math.floor(x), yi = Math.floor(y);
      var xf = x - xi, yf = y - yi;
      function r(a, b) {
        return zufall(a * 57 + b * 131);
      }
      var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      var a = r(xi, yi) + (r(xi + 1, yi) - r(xi, yi)) * u;
      var b = r(xi, yi + 1) + (r(xi + 1, yi + 1) - r(xi, yi + 1)) * u;
      return a + (b - a) * v;
    }

    function aufbauen() {
      w = screen.clientWidth;
      h = screen.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      zelle = w < 520 ? 10 : 13;
      spalten = Math.ceil(w / zelle);
      zeilen = Math.ceil(h / zelle);
      var n = spalten * zeilen;
      groesse = new Float32Array(n);
      farbe = new Uint8Array(n);
      schwelle = new Float32Array(n);
      var altPv = pv;
      pv = new Float32Array(n);
      if (altPv && altPv.length === n) pv.set(altPv);
      var mx = spalten / 2, my = zeilen / 2;
      var maxD = Math.sqrt(mx * mx + my * my);
      for (var y = 0; y < zeilen; y++) {
        for (var x = 0; x < spalten; x++) {
          var i = y * spalten + x;
          var no = rauschen(x / 5.5, y / 5.5) * 0.7 + rauschen(x / 2.1 + 40, y / 2.1) * 0.3;
          var j = zufall(i + 7);
          groesse[i] = 0.22 + no * 0.2 + j * 0.08; /* Radius in Zellen */
          var k = Math.min(FARBEN.length - 1, Math.floor(no * FARBEN.length * 1.05 + (j - 0.5) * 1.4));
          farbe[i] = no > 0.55 && zufall(i + 99) < 0.035 ? 255 : Math.max(0, k);
          var dx = x - mx, dy = y - my;
          var d = Math.sqrt(dx * dx + dy * dy) / maxD;
          /* Von der Mitte nach außen, mit Körnung: 0 bis 0.86 */
          schwelle[i] = 0.86 * (0.55 * d + 0.45 * zufall(i + 13));
        }
      }
      zeichnen();
    }

    function zeichnen() {
      if (!w) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (aus) return;
      var n = spalten * zeilen;
      var pfade = [];
      for (var f = 0; f <= FARBEN.length; f++) pfade.push(new Path2D());
      var grund = new Path2D();
      for (var i = 0; i < n; i++) {
        var sv = (scrollP - schwelle[i]) / 0.14;
        sv = sv < 0 ? 0 : sv > 1 ? 1 : sv;
        var v = pv[i] > sv ? pv[i] : sv;
        if (v >= 0.999) continue;
        var s = 1 - v;
        s = s * s * (3 - 2 * s); /* weich auf und zu */
        var x = (i % spalten) * zelle;
        var y = Math.floor(i / spalten) * zelle;
        var q = zelle * s + (s > 0.98 ? 0.6 : 0);
        var o = (zelle - q) / 2;
        grund.rect(x + o, y + o, q, q);
        var r = groesse[i] * zelle * s;
        if (r > 0.3) {
          var p = pfade[farbe[i] === 255 ? FARBEN.length : farbe[i]];
          p.moveTo(x + zelle / 2 + r, y + zelle / 2);
          p.arc(x + zelle / 2, y + zelle / 2, r, 0, 6.2832);
        }
      }
      ctx.fillStyle = GRUND;
      ctx.fill(grund);
      for (var c = 0; c < pfade.length; c++) {
        ctx.fillStyle = c === FARBEN.length ? FLECHTE : FARBEN[c];
        ctx.fill(pfade[c]);
      }
    }

    /* Zeiger öffnet einen weichen Kreis. */
    function oeffne(px, py, radius) {
      if (!w || aus) return;
      loch(px, py, radius);
      starte();
    }
    function loch(px, py, radius) {
      var R = radius || zelle * (touch ? 6.5 : 5.2);
      var x0 = Math.max(0, Math.floor((px - R) / zelle));
      var x1 = Math.min(spalten - 1, Math.ceil((px + R) / zelle));
      var y0 = Math.max(0, Math.floor((py - R) / zelle));
      var y1 = Math.min(zeilen - 1, Math.ceil((py + R) / zelle));
      for (var y = y0; y <= y1; y++) {
        for (var x = x0; x <= x1; x++) {
          var dx = x * zelle + zelle / 2 - px;
          var dy = y * zelle + zelle / 2 - py;
          var d = Math.sqrt(dx * dx + dy * dy) / R;
          if (d >= 1) continue;
          var t = 1.25 - d * d * 1.25;
          var i = y * spalten + x;
          if (t > pv[i]) pv[i] = t > 1 ? 1 : t;
        }
      }
    }
    /* Solange die Maus darüber ruht, bleibt ihr Fleck offen. */
    var ruht = null;

    function schritt(jetzt) {
      var dt = Math.min(0.05, (jetzt - zuletzt) / 1000 || 0.016);
      zuletzt = jetzt;
      var offen = false;
      var n = spalten * zeilen;
      for (var i = 0; i < n; i++) {
        if (pv[i] > 0) {
          /* Heilt langsam wieder zu: man sieht die Spur noch einen Moment. */
          pv[i] -= dt * 0.55;
          if (pv[i] < 0) pv[i] = 0;
          else offen = true;
        }
      }
      if (ruht && !aus) {
        loch(ruht[0], ruht[1]);
        offen = true;
      }
      zeichnen();
      if (offen) requestAnimationFrame(schritt);
      else laeuft = false;
    }
    function starte() {
      if (laeuft) return;
      laeuft = true;
      zuletzt = performance.now();
      requestAnimationFrame(schritt);
    }

    var benutzt = false;
    function zeiger(e) {
      if (e.isPrimary === false) return;
      benutzt = true;
      var r = canvas.getBoundingClientRect();
      /* Im Vorlauf auf dem Telefon ist das Fenster noch verkleinert. */
      var k = r.width ? canvas.offsetWidth / r.width : 1;
      var px = (e.clientX - r.left) * k, py = (e.clientY - r.top) * k;
      if (e.pointerType === 'mouse') ruht = [px, py];
      oeffne(px, py);
    }
    canvas.addEventListener('pointerleave', function () {
      ruht = null;
    });
    canvas.addEventListener('pointermove', zeiger, { passive: true });
    canvas.addEventListener('pointerdown', zeiger, { passive: true });

    /* Einladung: kurz nach dem Laden zieht eine unsichtbare Hand einmal
       einen Bogen durchs Polster. Wer schon selbst darüberfährt, bekommt
       sie nicht. */
    function einladung() {
      if (benutzt || scrollP > 0.02 || !w) return;
      var start = performance.now();
      var dauer = 1300;
      function tick(jetzt) {
        if (benutzt || scrollP > 0.02) return;
        var t = Math.min(1, (jetzt - start) / dauer);
        var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        var x = w * (0.22 + 0.56 * e);
        var y = h * (0.62 - Math.sin(e * Math.PI) * 0.26);
        oeffne(x, y, zelle * 5.8);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    setTimeout(einladung, 900);

    return {
      aufbauen: aufbauen,
      scroll: function (p) {
        scrollP = p;
        var weg = p >= 0.999;
        if (weg !== aus) {
          aus = weg;
          canvas.style.visibility = weg ? 'hidden' : '';
          if (weg) ruht = null;
        }
        if (!laeuft) zeichnen();
      }
    };
  })();

  /* ======================================================================
     Zeitleiste
     ====================================================================== */
  var tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

  /* Ausgangslage: Beispiel 0 liegt unter dem Polster, alle anderen rechts
     außerhalb. */
  panes.forEach(function (p, i) {
    p.style.zIndex = String(i + 1);
    if (i === 0) return;
    gsap.set(p, { xPercent: 118, skewX: -9 });
    gsap.set(p.firstElementChild, { xPercent: -118, skewX: 9 });
  });

  /* --- Vorlauf: Startbild groß, dann das Fenster -----------------------
     Am Rechner bleibt der Text links an seiner Kante, wird nur kleiner und
     rückt unter den Seitenkopf; das Fenster kommt von unten. Auf dem
     Telefon wird die Überschrift kleiner, das Fenster wächst von unten
     herein. Die Startwerte hat das kleine Skript direkt nach dem Hero
     schon gemessen und gesetzt (window.__vwStart), damit beim Laden nichts
     springt. Hier laufen sie nur noch auf null zurück. */
  var vorlauf = [];
  function baueVorlauf(w) {
    vorlauf.forEach(function (t) {
      t.kill();
    });
    vorlauf = [];
    w.forEach(function (e) {
      var el = e[0], v = e[1];
      if (v.autoAlpha === 0) {
        vorlauf.push(tl.from(el, { autoAlpha: 0, duration: V * 0.4 }, V * 0.6));
        return;
      }
      var von = { y: v.y || 0, scale: v.scale || 1, ease: 'power2.inOut', duration: V };
      if (v.transformOrigin) von.transformOrigin = v.transformOrigin;
      vorlauf.push(tl.from(el, von, 0));
    });
  }
  (window.__vwStart || []).forEach(function (e) {
    e[0].style.cssText = '';
  });
  baueVorlauf(window.__vwStart || []);

  /* Ändert sich die Fenstergröße, passt das gemessene Startbild nicht
     mehr (zu große Schrift, Knopf unten abgeschnitten). Dann neu messen.
     Auf dem Telefon zählt nur die Breite: die Adressleiste ändert beim
     Scrollen ständig die Höhe. */
  function neuVorlauf() {
    if (!window.__vwMiss) return;
    var t = tl.time();
    vorlauf.forEach(function (tw) {
      tw.kill();
    });
    vorlauf = [];
    (window.__vwStart || []).forEach(function (e) {
      gsap.set(e[0], { clearProps: 'transform,opacity,visibility' });
    });
    window.__vwStart = window.__vwMiss();
    baueVorlauf(window.__vwStart);
    /* Gleiche Zeit rendert GSAP nicht neu; über null erzwingen. */
    tl.time(0, true);
    tl.time(t);
    if (moos) moos.scroll(polster.p);
  }
  window.__vwNeu = neuVorlauf;

  var masse = [window.innerWidth, window.innerHeight];
  var neuMessen = null;
  window.addEventListener('resize', function () {
    clearTimeout(neuMessen);
    neuMessen = setTimeout(function () {
      var bw = window.innerWidth, bh = window.innerHeight;
      var anders = bw !== masse[0] || (!schmal && Math.abs(bh - masse[1]) > 40);
      if (!anders || !window.__vwMiss) return;
      masse = [bw, bh];
      neuVorlauf();
    }, 200);
  });

  /* --- Das Polster löst sich auf ---------------------------------------- */
  var polster = { p: 0 };
  if (moos) {
    tl.to(
      polster,
      {
        p: 1,
        duration: 0.8,
        ease: 'power1.inOut',
        onUpdate: function () {
          moos.scroll(polster.p);
        }
      },
      V + 0.05
    );
  }
  tl.to(roll, { yPercent: -100 / ZEILEN, ease: 'power3.inOut', duration: 0.4 }, V + 0.4);

  /* --- Wisch je Beispiel ------------------------------------------------- */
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
    tl.to(roll, { yPercent: (-100 / ZEILEN) * (k + 1), ease: 'power3.inOut', duration: 0.5 }, t + 0.06);
  }
  for (var k = 1; k < N; k++) wisch(k, start(k));

  /* --- Filme --------------------------------------------------------------
     Jede Seite läuft so weit, wie der Besucher scrollt, vor und zurück, wie
     auf der echten Seite. Der Film kommt als Ganzes (Blob), damit Sprünge
     ohne Teilabrufe des Servers gehen. Gesprungen wird erst, wenn der
     letzte Sprung angekommen ist. */
  function machFilm(box) {
    var video = box.querySelector('video'), stand = { t: 0 };
    var besetzt = false, offen = null, hund = null;
    function fertig() {
      clearTimeout(hund);
      besetzt = false;
      if (offen !== null) { var z = offen; offen = null; suche(z); }
    }
    function suche(z) {
      if (Math.abs(video.currentTime - z) < 0.02) return;
      besetzt = true;
      hund = setTimeout(fertig, 300);
      try { video.currentTime = z; } catch (e) { fertig(); }
    }
    video.addEventListener('seeked', fertig);
    return {
      stand: stand,
      zeige: function () {
        if (!video.duration || !isFinite(video.duration)) return;
        var z = Math.max(0, Math.min(video.duration - 0.02, stand.t * video.duration));
        if (besetzt) offen = z; else suche(z);
      },
      hole: function () {
        var selbst = this, name = box.getAttribute('data-film');
        var klein = window.matchMedia('(max-width: 699px)').matches ? '-m' : '';
        return fetch('/assets/video/hero/' + name + klein + '.mp4?v=20270102b').then(function (r) {
          if (!r.ok) throw 0;
          return r.blob();
        }).then(function (b) {
          return new Promise(function (ja) {
            video.addEventListener('loadeddata', function () {
              function los() { box.classList.add('ist-da'); selbst.zeige(); ja(); }
              /* iPhone zeigt Sprünge erst, wenn der Film einmal lief. */
              var p;
              try { p = video.play(); } catch (e) {}
              if (p && p.then) p.then(function () { video.pause(); los(); }, los);
              else { video.pause(); los(); }
            }, { once: true });
            video.addEventListener('error', function () { box.classList.remove('ist-da'); ja(); });
            video.src = URL.createObjectURL(b);
            video.load();
          });
        }).catch(function () {});
      }
    };
  }
  var filme = [];
  panes.forEach(function (p, k) {
    var ab = k ? start(k) + 0.3 : V + 0.6;
    var bis = (k ? start(k) + WISCH : V + 0.85) + D - 0.08;
    var box = p.querySelector('.film');
    if (box) {
      var f = machFilm(box);
      filme.push(f);
      tl.to(f.stand, { t: 1, ease: 'none', duration: bis - ab, onUpdate: f.zeige }, ab);
      return;
    }
    var auto = p.querySelector('.s6__auto');
    if (auto) {
      tl.to(auto, { x: function () { return p.clientWidth * 1.4; }, ease: 'power1.in', duration: bis - ab - 0.25 }, ab + 0.25);
      tl.to(p.querySelector('.s6'), { className: 'vw__site s6 faehrt', duration: 0.01 }, ab + 0.22);
    }
  });
  /* Nacheinander und erst nach dem Laden der Seite. Im Datensparmodus
     bleiben die Standbilder. */
  function holeFilme() {
    if ((navigator.connection && navigator.connection.saveData) || !window.fetch || !window.URL) return;
    if (!filme.length) return;
    /* Der erste Film sofort, die übrigen erst, wenn jemand wirklich scrollt.
       Wer nur kurz schaut, lädt so gut 1 MB weniger. */
    var erster = filme[0].hole(), los = false;
    function rest() {
      if (los) return;
      los = true;
      window.removeEventListener('scroll', rest);
      filme.slice(1).reduce(function (kette, f) { return kette.then(function () { return f.hole(); }); }, erster);
    }
    if (window.scrollY > 0) rest();
    else window.addEventListener('scroll', rest, { passive: true });
  }
  if (document.readyState === 'complete') holeFilme();
  else window.addEventListener('load', holeFilme);


  /* --- Fächer ------------------------------------------------------------ */
  /* Auf dem Telefon ist das Fenster schmal: enger fächern, sonst ragen die
     äußeren Karten aus dem Bild. Mehr Karten stehen enger. */
  var SPREIZ = (schmal ? 11 : 18) * Math.min(1.15, 4 / (N - 1));
  var KLEIN = (schmal ? 0.56 : 0.5) - Math.max(0, N - 5) * 0.03;
  var mitte = (N - 1) / 2;
  /* Die verdeckten Seiten sind beim Wischen um 9 % nach links gewichen.
     Solange das Fenster beschneidet, sieht man das nicht; sobald es sich
     für den Fächer öffnet, stünde ihr Rand plötzlich links heraus und sie
     sprängen. Unter der obersten Seite rücken sie deshalb vorher unsichtbar
     zurück, dann schwingen alle aus derselben Lage heraus. */
  tl.set(panes.slice(0, N - 1), { xPercent: 0 }, F - 0.01);
  tl.set(screen, { className: 'vw__screen is-open' }, F);
  if (shell) tl.to(shell, { autoAlpha: 0, scale: 0.96, duration: 0.45, ease: 'power2.out' }, F);
  if (chrome) tl.to(chrome, { autoAlpha: 0, y: -10, duration: 0.35, ease: 'power2.out' }, F);
  for (var i = 0; i < N; i++) {
    var d = i - mitte;
    tl.to(
      panes[i],
      {
        xPercent: d * SPREIZ,
        yPercent: Math.abs(d) * 4 - (schmal ? 6 : 9),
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
  tl.to({}, { duration: Math.max(0.01, ENDE - tl.duration()) });

  /* --- Zustände außerhalb der Zeitleiste: Adresse, Knöpfe ---------------- */
  var szene = null;
  function setzeSzene(t) {
    var s = t < V + 0.55 ? -1 : 0;
    for (var n = 1; n < N; n++) if (t >= start(n) + 0.31) s = n;
    if (t >= F + 0.3) s = N;
    if (s === szene) return;
    szene = s;
    if (url) url.textContent = s < 0 ? START_URL : urls[Math.min(s, N - 1)];
    var tint = s >= 0 && s < N ? panes[s].getAttribute('data-tint') : '';
    if (tint) vw.style.setProperty('--vw-tint', tint);
    else vw.style.removeProperty('--vw-tint');
    knoepfe.forEach(function (b) {
      var n = +b.getAttribute('data-vw-go');
      b.classList.toggle('is-on', s === N || n === s);
      b.setAttribute('aria-current', n === s ? 'true' : 'false');
    });
  }

  /* Seitenkopf durchsichtig, solange die Bühne klebt. */
  var hdr = document.querySelector('.hdr');
  var kopfAn = null;
  function kopf(self) {
    if (!hdr) return;
    var an = window.scrollY < self.end - 2;
    if (an === kopfAn) return;
    kopfAn = an;
    hdr.classList.toggle('in-vw', an);
  }

  var st = ScrollTrigger.create({
    trigger: vw,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.6,
    animation: tl,
    invalidateOnRefresh: true,
    onRefresh: function (self) {
      if (moos) {
        moos.aufbauen();
        moos.scroll(polster.p);
      }
      kopf(self);
    },
    onUpdate: kopf
  });
  kopf(st);
  /* Am Ende der Glättung hängen, nicht am Scrollereignis: sonst steht die
     Adresse eine Szene hinter dem Bild. */
  tl.eventCallback('onUpdate', function () {
    setzeSzene(tl.time());
  });
  setzeSzene(0);
  if (moos) moos.aufbauen();

  /* Knöpfe springen an das Ende des jeweiligen Wischs. */
  knoepfe.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.getAttribute('data-vw-go');
      var t = n ? start(n) + WISCH + 0.55 : V + 1.5;
      var y = st.start + (st.end - st.start) * (t / tl.duration());
      if (window.lenis) window.lenis.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  /* Zeiger für das Punkteraster im Hintergrund: einmal pro Bild. */
  var buehne = vw.querySelector('.vw__stage');
  if (buehne && !touch) {
    var mx = 0, my = 0, offen = false;
    buehne.addEventListener(
      'pointermove',
      function (e) {
        var r = buehne.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
        if (offen) return;
        offen = true;
        requestAnimationFrame(function () {
          offen = false;
          buehne.style.setProperty('--mx', mx + 'px');
          buehne.style.setProperty('--my', my + 'px');
        });
      },
      { passive: true }
    );
    buehne.addEventListener('pointerleave', function () {
      buehne.style.removeProperty('--mx');
      buehne.style.removeProperty('--my');
    });
  }

  /* Neu geladen oder zurückgekommen, mitten in der Szene: sofort dort
     stehen, nicht erst sichtbar hinspulen. */
  function ankommen() {
    st.refresh();
    var tw = st.getTween && st.getTween();
    if (tw) tw.progress(1);
    if (window.scrollY > 4) tl.progress(st.progress);
    /* Sonst bleibt das Raster über der Beispielseite liegen. */
    if (moos) moos.scroll(polster.p);
    filme.forEach(function (f) { f.zeige(); });
  }
  if (document.readyState === 'complete') ankommen();
  else window.addEventListener('load', ankommen);

  window.__vw = { tl: tl, st: st, start: start, D: D, F: F };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      ScrollTrigger.refresh();
    });
  }
})();
