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

  eye.addEventListener('click', function () {
    var show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  
  
  window.onCaptchaOk = function () { if (capErr) capErr.hidden = true; };
  window.onCaptchaExpired = function () {};
  function captchaToken() {
    return (window.grecaptcha && typeof grecaptcha.getResponse === 'function') ? grecaptcha.getResponse() : '';
  }

  
  function fitCaptcha() {
    var box = document.querySelector('.captcha');
    if (!box) return;
    var widget = box.firstElementChild;
    var avail = box.parentNode.clientWidth;
    var h = window.innerHeight;
    var s = Math.min(1, avail / 304);
    if (document.body.classList.contains('is-login')) {
      if (h <= 620) s = Math.min(s, 0.7);
      else if (h < 700) s = Math.min(s, 0.75);
      else if (h < 760) s = Math.min(s, 0.8);
      else if (h < 860) s = Math.min(s, 0.85);
    }
    widget.style.transform = 'scale(' + s + ')';
    box.style.width = Math.round(304 * s) + 'px';
    box.style.height = Math.round(78 * s) + 'px';
  }
  fitCaptcha();
  window.addEventListener('resize', fitCaptcha);
  window.addEventListener('load', fitCaptcha);

  function check() {
    var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    var okPw = pw.value.length >= 6;
    var okCap = !!captchaToken();
    email.setAttribute('aria-invalid', String(!okEmail));
    pw.setAttribute('aria-invalid', String(!okPw));
    emailErr.hidden = okEmail;
    pwErr.hidden = okPw;
    if (capErr) capErr.hidden = okCap;
    return okEmail && okPw && okCap;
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

    
    
    
    
    
    
    
    
    
    
    
    
    setTimeout(function () {
      status.textContent = 'Demo only: connect this form to your login service.';
      submit.disabled = false;
      if (window.grecaptcha) grecaptcha.reset();
    }, 800);
  });
})();