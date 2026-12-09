(function () {
  var el = document.getElementById('preloader');
  if (!el) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MIN = reduce ? 200 : 1900;   // logo + line animation time
  var t0 = Date.now();
  var closed = false;

  function close() {
    if (closed) return;
    closed = true;
    el.classList.add('is-done');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700);
  }
  function ready() {
    setTimeout(close, Math.max(0, MIN - (Date.now() - t0)));
  }

  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready);
  setTimeout(close, 4500); // hard stop if some asset hangs
})();
