(function () {
  var KEY = 'witsync_cookie_consent';
  var box = document.getElementById('cookie-banner');
  if (!box) return;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved) return;
  box.hidden = false;
  box.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-cookie]');
    if (!b) return;
    try { localStorage.setItem(KEY, b.getAttribute('data-cookie')); } catch (e) {}
    box.hidden = true;
  });
})();