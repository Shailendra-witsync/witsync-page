(function () {
  var form = document.getElementById('forgot-form');
  if (!form) return;

  var email = form.elements['email'];
  var err = document.getElementById('email-err');
  var status = form.querySelector('.status');
  var submit = form.querySelector('.submit');
  var formView = document.getElementById('forgot-view');
  var sentView = document.getElementById('sent-view');
  var sentEmail = document.getElementById('sent-email');
  var resend = document.getElementById('resend');
  var resendStatus = document.getElementById('resend-status');

  function valid() {
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    email.setAttribute('aria-invalid', String(!ok));
    err.hidden = ok;
    return ok;
  }
  email.addEventListener('input', function () { if (email.getAttribute('aria-invalid') === 'true') valid(); });

  /* TODO: replace with your API call, e.g. fetch('/api/forgot-password', {method:'POST', body: JSON.stringify({email: addr})}).
     Always show the same "check your email" message, whether or not the account exists. */
  function sendLink(addr) {
    return new Promise(function (resolve) { setTimeout(resolve, 800); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'status';
    status.textContent = '';
    if (!valid()) { email.focus(); return; }

    submit.disabled = true;
    status.textContent = 'Sending…';
    sendLink(email.value.trim()).then(function () {
      sentEmail.textContent = email.value.trim();
      formView.hidden = true;
      sentView.hidden = false;
      var h = sentView.querySelector('h2');
      h.setAttribute('tabindex', '-1');
      h.focus();
    }).catch(function () {
      status.className = 'status err';
      status.textContent = 'Could not send the link. Try again.';
    }).then(function () { submit.disabled = false; });
  });

  resend.addEventListener('click', function () {
    resend.disabled = true;
    resendStatus.className = 'status';
    resendStatus.textContent = 'Sending…';
    sendLink(email.value.trim()).then(function () {
      resendStatus.textContent = 'Link sent again.';
    }).catch(function () {
      resendStatus.className = 'status err';
      resendStatus.textContent = 'Could not send the link. Try again.';
    }).then(function () {
      setTimeout(function () { resend.disabled = false; }, 15000);
    });
  });
})();
