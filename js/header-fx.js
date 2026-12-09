(function () {
  var nav = document.querySelector('nav');
  if (!nav) return;

  // keeps page height stable when the nav leaves the normal flow
  var spacer = document.createElement('div');
  spacer.className = 'nav-spacer';
  nav.parentNode.insertBefore(spacer, nav.nextSibling);

  var start = 0, fixed = false, ticking = false;

  function measure() {
    if (fixed) return;
    start = nav.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
  }

  function setFixed(on) {
    if (on === fixed) return;
    fixed = on;
    if (on) spacer.style.height = nav.offsetHeight + 'px';
    spacer.style.display = on ? 'block' : 'none';
    nav.classList.toggle('is-fixed', on);
    if (!on) measure();
  }

  function update() {
    var y = window.scrollY || window.pageYOffset || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    setFixed(y >= start);
    nav.style.setProperty('--scroll', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', function () {
    if (fixed) { spacer.style.height = nav.offsetHeight + 'px'; }
    measure(); update();
  });
  window.addEventListener('load', function () { measure(); update(); });

  measure();
  update();
})();
