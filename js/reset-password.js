(function () {
  var form = document.getElementById('reset-form');
  if (!form) return;

  var pw = form.elements['password'];
  var cf = form.elements['confirm'];
  var status = form.querySelector('.status');
  var submit = form.querySelector('.submit');
  var meter = document.getElementById('meter');
  var rules = document.querySelectorAll('#rules li');
  var views = {
    form: document.getElementById('reset-view'),
    done: document.getElementById('done-view'),
    bad: document.getElementById('bad-view')
  };
  var params = new URLSearchParams(location.search);
  var token = params.get('token');   // reset token from the emailed link

  function show(name) {
    Object.keys(views).forEach(function (k) { views[k].hidden = k !== name; });
    var h = views[name].querySelector('h2');
    h.setAttribute('tabindex', '-1'); h.focus();
  }
  /* TODO: verify `token` with your API on load. If it is invalid or expired, call show('bad').
     For a demo, open reset-password.html?expired=1 to preview the expired state. */
  if (params.get('expired')) show('bad');

  var tests = {
    len: function (v) { return v.length >= 8; },
    'case': function (v) { return /[a-z]/.test(v) && /[A-Z]/.test(v); },
    num: function (v) { return /\d/.test(v); },
    sym: function (v) { return /[^A-Za-z0-9]/.test(v); }
  };
  function score() {
    var n = 0;
    Array.prototype.forEach.call(rules, function (li) {
      var ok = tests[li.getAttribute('data-r')](pw.value);
      li.classList.toggle('ok', ok);
      if (ok) n++;
    });
    meter.setAttribute('data-s', pw.value ? String(n) : '0');
    return n;
  }
  function setErr(el, bad) {
    el.setAttribute('aria-invalid', String(bad));
    el.closest('.lg-field').querySelector('.err-msg').hidden = !bad;
    return !bad;
  }
  function checkPw() { return setErr(pw, score() < 4); }
  function checkCf() { return setErr(cf, !cf.value || cf.value !== pw.value); }

  pw.addEventListener('input', function () {
    score();
    if (pw.getAttribute('aria-invalid') === 'true') checkPw();
    if (cf.value) checkCf();
  });
  cf.addEventListener('input', function () { if (cf.getAttribute('aria-invalid') === 'true') checkCf(); });

  Array.prototype.forEach.call(form.querySelectorAll('.eye'), function (eye) {
    eye.addEventListener('click', function () {
      var input = eye.parentNode.querySelector('input');
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(show));
      eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'status';
    status.textContent = '';
    var a = checkPw(), b = checkCf();
    if (!a || !b) {
      (a ? cf : pw).focus();
      status.className = 'status err';
      status.textContent = 'Fix the highlighted fields and try again.';
      return;
    }
    submit.disabled = true;
    status.textContent = 'Updating your password…';

    /* TODO: POST { token: token, password: pw.value } to your reset endpoint.
       On success call show('done'); if the token is expired call show('bad'). */
    setTimeout(function () {
      submit.disabled = false;
      status.textContent = '';
      show('done');
    }, 800);
  });
})();
