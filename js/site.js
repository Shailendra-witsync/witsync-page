(function () {
  const menuButton = document.querySelector('.burger');
  const menu = document.getElementById('main-menu');
  if (!menuButton || !menu) return;

  function setMenuOpen(isOpen) {
    menu.classList.toggle('open', isOpen);
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  menuButton.addEventListener('click', function () {
    setMenuOpen(!menu.classList.contains('open'));
  });
  menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') setMenuOpen(false);
  });
  document.addEventListener('click', function (event) {
    if (!event.target.closest('nav')) setMenuOpen(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1100) setMenuOpen(false);
  });
})();