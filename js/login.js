(function () {
  var form = document.getElementById('login-form');
  if (!form) return;

  var email = form.elements['email'];
  var pw = form.elements['password'];
  var emailErr = document.getElementById('email-err');
  var pwErr = document.getElementById('pw-err');
  var capErr = document.getElementById('cap-err');
  var status = form.querySelector('.status');
  var submit = form.querySelector('.submit');
  var eye = form.querySelector('.eye');

  var emailOk = function () { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()); };
  var pwOk = function () { return pw.value.length >= 6; };
  var captchaToken = function () {
    return (window.grecaptcha && typeof grecaptcha.getResponse === 'function') ? grecaptcha.getResponse() : '';
  };

  function refreshState() {
    var ready = emailOk() && pwOk() && !!captchaToken();
    submit.classList.toggle('is-idle', !ready);
    submit.setAttribute('aria-disabled', String(!ready));
  }
  form.addEventListener('input', refreshState);

  eye.addEventListener('click', function () {
    var show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  window.onCaptchaOk = function () { if (capErr) capErr.hidden = true; refreshState(); };
  window.onCaptchaExpired = function () { refreshState(); };

  /* scale the reCAPTCHA widget down only on very narrow screens */
  function fitCaptcha() {
    var box = form.querySelector('.captcha');
    if (!box) return;
    var widget = box.firstElementChild;
    var s = Math.min(1, box.parentNode.clientWidth / 304);
    widget.style.transform = 'scale(' + s + ')';
    box.style.width = Math.round(304 * s) + 'px';
    box.style.height = Math.round(78 * s) + 'px';
  }
  fitCaptcha();
  window.addEventListener('resize', fitCaptcha);
  window.addEventListener('load', fitCaptcha);

  function check() {
    var okE = emailOk(), okP = pwOk(), okC = !!captchaToken();
    email.setAttribute('aria-invalid', String(!okE));
    pw.setAttribute('aria-invalid', String(!okP));
    emailErr.hidden = okE;
    pwErr.hidden = okP;
    if (capErr) capErr.hidden = okC;
    return okE && okP && okC;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'status';
    status.textContent = '';
    if (!check()) {
      status.className = 'status err';
      status.textContent = 'Fix the highlighted fields and try again.';
      return;
    }

    submit.disabled = true;
    status.textContent = 'Signing you in…';

    /* TODO: connect this form to your login service (POST email, password, remember, captcha token) */
    setTimeout(function () {
      status.textContent = 'Demo only: connect this form to your login service.';
      submit.disabled = false;
      if (window.grecaptcha) grecaptcha.reset();
      refreshState();
    }, 800);
  });

  refreshState();
})();