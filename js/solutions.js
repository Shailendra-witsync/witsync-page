(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;

  /* ---- generic "one item is highlighted, hover/focus moves it" helper ---- */
  function highlight(items, cls, onSet) {
    items.forEach(function (el, i) {
      var set = function () { items.forEach(function (x) { x.classList.toggle(cls, x === el); }); if (onSet) onSet(el, i); };
      el.addEventListener('mouseenter', set);
      el.addEventListener('focus', set);
    });
  }

  /* ---- Fintech Solutions carousel ---- */
  var track = document.getElementById('sl-track');
  if (track) {
    var cards = [].slice.call(track.querySelectorAll('.sl-card'));
    var prog = document.getElementById('sl-prog'), bar = document.getElementById('sl-bar');

    var reveal = function (c) {                       /* keep a hovered, half-hidden card fully in view */
      var l = c.offsetLeft, r = l + c.offsetWidth, vl = track.scrollLeft, vr = vl + track.clientWidth, pad = 24, to = null;
      if (r > vr - 8) to = r - track.clientWidth + pad; else if (l < vl + 8) to = l - pad;
      if (to !== null) track.scrollTo({ left: Math.max(0, to), behavior: reduce ? 'auto' : 'smooth' });
    };
    highlight(cards, 'on', function (el) { reveal(el); });

    var syncBar = function () {
      var max = track.scrollWidth - track.clientWidth;
      if (max <= 4) { prog.hidden = true; return; }
      prog.hidden = false;
      var w = track.clientWidth / track.scrollWidth;
      bar.style.width = (w * 100) + '%';
      bar.style.left = ((track.scrollLeft / max) * (1 - w) * 100) + '%';
    };
    track.addEventListener('scroll', syncBar, { passive: true });
    window.addEventListener('resize', syncBar);
    prog.addEventListener('click', function (e) {
      var rc = prog.getBoundingClientRect(), p = (e.clientX - rc.left) / rc.width;
      track.scrollTo({ left: p * (track.scrollWidth - track.clientWidth), behavior: reduce ? 'auto' : 'smooth' });
    });

    if (touch) {                                        /* no hover on touch: highlight the card that is scrolled into place */
      var t = null;
      track.addEventListener('scroll', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          var best = 0, d = 1e9;
          cards.forEach(function (c, i) { var x = Math.abs(c.offsetLeft - track.scrollLeft - 4); if (x < d) { d = x; best = i; } });
          cards.forEach(function (c, i) { c.classList.toggle('on', i === best); });
        }, 120);
      }, { passive: true });
    }
    syncBar();
  }

  /* ---- Fintech Services: hovered card turns dark ---- */
  var sc = [].slice.call(document.querySelectorAll('.svc .sc'));
  if (sc.length) highlight(sc, 'dark');

  /* ---- Why WITSYNC: hovered item is highlighted and shows its description ---- */
  var it = [].slice.call(document.querySelectorAll('.why .it'));
  if (it.length) highlight(it, 'on');
})();
