(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var status = form.querySelector('.status');
  var submit = form.querySelector('.submit');
  var capErr = document.getElementById('cap-err');
  var formView = document.getElementById('form-view');
  var doneView = document.getElementById('done-view');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var rules = {
    name: function (v) { return v.trim().length > 1; },
    email: function (v) { return EMAIL.test(v.trim()); },
    topic: function (v) { return !!v; },
    message: function (v) { return v.trim().length >= 10; }
  };

  /* contact.html?topic=access (or demo, consultation, support, other) pre-selects the topic */
  var wanted = new URLSearchParams(location.search).get('topic');
  if (wanted && form.querySelector('#topic option[value="' + wanted.replace(/[^a-z]/g, '') + '"]')) {
    form.elements['topic'].value = wanted.replace(/[^a-z]/g, '');
  }

  function mark(el, ok) {
    el.closest('.lg-field').querySelector('.err-msg').hidden = ok;
    el.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  var captchaToken = function () {
    return (window.grecaptcha && typeof grecaptcha.getResponse === 'function') ? grecaptcha.getResponse() : '';
  };

  /* check a field when the person leaves it; clear the error as soon as it is fixed */
  form.addEventListener('focusout', function (e) {
    var el = e.target;
    if (rules[el.name] && el.value) mark(el, rules[el.name](el.value));
  });
  form.addEventListener('input', function (e) {
    var el = e.target;
    if (rules[el.name] && el.getAttribute('aria-invalid') === 'true') mark(el, rules[el.name](el.value));
  });
  window.addEventListener('load', function () {
    /* captcha ticked: hide its error */
    var t = setInterval(function () { if (captchaToken()) { capErr.hidden = true; clearInterval(t); } }, 600);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'status';
    status.textContent = '';

    var ok = true, first = null;
    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      if (!mark(el, rules[name](el.value))) { ok = false; first = first || el; }
    });
    var capOk = !!captchaToken();
    capErr.hidden = capOk;
    if (!capOk) ok = false;

    if (!ok) {
      if (first) first.focus();
      status.className = 'status err';
      status.textContent = 'Fix the highlighted fields and try again.';
      return;
    }

    submit.disabled = true;
    status.textContent = 'Sending your message…';

    /* TODO: POST name, email, company, topic, message and the captcha token (grecaptcha.getResponse()) to your contact API.
       On success call showDone(); on error re-enable the button and show the message in `status`. */
    setTimeout(function () {
      status.textContent = '';
      submit.disabled = false;
      showDone();
    }, 800);
  });

  function showDone() {
    document.getElementById('done-name').textContent = form.elements['name'].value.trim();
    document.getElementById('done-email').textContent = form.elements['email'].value.trim();
    formView.hidden = true;
    doneView.hidden = false;
    var h = doneView.querySelector('h2');
    h.setAttribute('tabindex', '-1');
    h.focus();
  }

  document.getElementById('again').addEventListener('click', function () {
    form.reset();
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid]'), function (el) { el.removeAttribute('aria-invalid'); });
    if (window.grecaptcha) grecaptcha.reset();
    doneView.hidden = true;
    formView.hidden = false;
    form.elements['name'].focus();
  });
})();
