(function () {
  var form = document.getElementById('register-form');
  if (!form) return;

  var status = form.querySelector('.status');
  var backBtn = document.getElementById('back');
  var nextBtn = document.getElementById('next');
  var panels = form.querySelectorAll('.lg-step');
  var dots = document.querySelectorAll('#steps li[data-s]');
  var lines = document.querySelectorAll('#steps .line');
  var formView = document.getElementById('form-view');
  var doneView = document.getElementById('done-view');

  var file = document.getElementById('cert');
  var fileBtn = document.getElementById('cert-btn');
  var fileName = document.getElementById('cert-name');
  var fileBox = document.getElementById('cert-box');
  var fileErr = document.getElementById('cert-err');
  var capErr = document.getElementById('cap-err');
  var DEFAULT_NAME = fileName.textContent;
  var DEFAULT_ERR = fileErr.textContent;
  var MAX = 10 * 1024 * 1024;
  var OK_EXT = /\.(doc|docx|pdf|zip)$/i;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var TOTAL = 3;
  var cur = 1;

  var rules = {
    country: function (v) { return !!v; },
    address: function (v) { return v.trim().length > 4; },
    entity: function (v) { return v.trim().length > 1; },
    gaap: function (v) { return !!v; },
    pname: function (v) { return v.trim().length > 1; },
    designation: function (v) { return v.trim().length > 1; },
    gender: function (v) { return !!v; },
    dob: function (v) {
      if (!v) return false;
      var d = new Date(v), now = new Date();
      if (isNaN(d) || d > now) return false;
      var age = now.getFullYear() - d.getFullYear();
      var m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
      return age >= 18;
    },
    pemail: function (v) { return EMAIL.test(v.trim()); }
  };
  var fieldsOf = {
    1: ['country', 'gaap', 'entity', 'address'],
    2: ['pname', 'designation', 'gender', 'dob', 'pemail']
  };
  var firstFocus = { 1: 'country', 2: 'pname', 3: 'cert-btn' };

  /* the date picker stops at "18 years ago" */
  var t = new Date(); t.setFullYear(t.getFullYear() - 18);
  form.elements['dob'].max = t.toISOString().slice(0, 10);

  function errOf(el) { return el.closest('.lg-field, .lg-checks > div').querySelector('.err-msg'); }
  function mark(el, ok) {
    var p = errOf(el);
    if (p) p.hidden = ok;
    if (el.type !== 'checkbox' && el.type !== 'radio') el.setAttribute('aria-invalid', String(!ok));
    return ok;
  }

  /* ---------- certificate upload (click, keyboard or drag & drop) ---------- */
  function size(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }

  function checkFile() {
    var f = file.files[0];
    if (!f) {
      fileName.textContent = DEFAULT_NAME;
      fileBtn.textContent = 'Browse';
      fileBox.classList.remove('has', 'bad');
      fileErr.textContent = DEFAULT_ERR;
      fileErr.hidden = false;
      return false;
    }
    var typeOk = OK_EXT.test(f.name), sizeOk = f.size <= MAX, ok = typeOk && sizeOk;
    fileName.textContent = f.name + ' (' + size(f.size) + ')';
    fileBtn.textContent = 'Change';
    fileBox.classList.toggle('has', ok);
    fileBox.classList.toggle('bad', !ok);
    if (!typeOk) fileErr.textContent = 'This file type is not supported. Upload a DOC, DOCX, PDF or ZIP file.';
    else if (!sizeOk) fileErr.textContent = 'This file is larger than 10 MB. Choose a smaller file.';
    fileErr.hidden = ok;
    return ok;
  }
  fileBox.addEventListener('click', function (e) { if (e.target !== file) file.click(); });
  file.addEventListener('change', checkFile);
  ['dragenter', 'dragover'].forEach(function (ev) {
    fileBox.addEventListener(ev, function (e) { e.preventDefault(); fileBox.classList.add('drag'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    fileBox.addEventListener(ev, function (e) { e.preventDefault(); fileBox.classList.remove('drag'); });
  });
  fileBox.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files.length) {
      try { file.files = e.dataTransfer.files; } catch (err) { return; }
      checkFile();
    }
  });

  var captchaToken = function () {
    return (window.grecaptcha && typeof grecaptcha.getResponse === 'function') ? grecaptcha.getResponse() : '';
  };

  /* ---------- steps ---------- */
  function validateStep(n) {
    var ok = true, first = null;
    function fail(el) { ok = false; first = first || el; }

    (fieldsOf[n] || []).forEach(function (name) {
      var el = form.elements[name];
      if (!mark(el, rules[name](el.value))) fail(el);
    });

    if (n === 2) {
      var admin = form.querySelector('input[name="admin"]');
      var adminOk = !!form.querySelector('input[name="admin"]:checked');
      mark(admin, adminOk);
      if (!adminOk) fail(admin);
    }

    if (n === 3) {
      if (!checkFile()) fail(fileBtn);
      ['c1', 'c2', 'c3'].forEach(function (name) {
        var el = form.elements[name];
        if (!mark(el, el.checked)) fail(el);
      });
      var capOk = !!captchaToken();
      capErr.hidden = capOk;
      if (!capOk) fail(null);
    }

    if (first && first.focus) first.focus();
    return ok;
  }

  function goTo(n, focus) {
    cur = n;
    Array.prototype.forEach.call(panels, function (p, i) { p.hidden = (i + 1) !== n; });
    Array.prototype.forEach.call(dots, function (d, i) {
      d.classList.toggle('is-on', i + 1 === n);
      d.classList.toggle('is-done', i + 1 < n);
      if (i + 1 === n) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(lines, function (l, i) { l.classList.toggle('is-done', i + 1 < n); });
    backBtn.hidden = n === 1;
    nextBtn.textContent = n === TOTAL ? 'Register' : 'Next';
    status.className = 'status';
    status.textContent = '';
    if (focus !== false) {
      var el = document.getElementById(firstFocus[n]);
      if (el) el.focus();
    }
  }

  backBtn.addEventListener('click', function () { if (cur > 1) goTo(cur - 1); });

  /* ---------- friendly live validation: check a field when the person leaves it, fix errors as they type ---------- */
  form.addEventListener('focusout', function (e) {
    var el = e.target, name = el.name;
    if (rules[name] && el.value) mark(el, rules[name](el.value));
  });
  form.addEventListener('input', function (e) {
    var el = e.target, name = el.name;
    if (rules[name]) { if (el.getAttribute('aria-invalid') === 'true') mark(el, rules[name](el.value)); }
    else if (name === 'admin') mark(el, true);
    else if (/^c[123]$/.test(name)) mark(el, el.checked);
  });

  /* ---------- submit (Enter key moves to the next step) ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'status';
    status.textContent = '';

    if (cur < TOTAL) {
      if (validateStep(cur)) goTo(cur + 1);
      return;
    }

    for (var n = 1; n <= TOTAL; n++) {
      if (!validateStep(n)) {
        if (n !== cur) { goTo(n, false); validateStep(n); }
        status.className = 'status err';
        status.textContent = 'Fix the highlighted fields and try again.';
        return;
      }
    }

    nextBtn.disabled = true;
    backBtn.disabled = true;
    status.textContent = 'Submitting your registration…';

    /* TODO: send new FormData(form) plus the captcha token (grecaptcha.getResponse()) to your registration API.
       On success call showDone(); on error re-enable the buttons and show the message in `status`. */
    setTimeout(function () {
      status.textContent = '';
      nextBtn.disabled = false;
      backBtn.disabled = false;
      showDone();
    }, 900);
  });

  function showDone() {
    document.getElementById('done-email').textContent = form.elements['pemail'].value.trim();
    formView.hidden = true;
    doneView.hidden = false;
    var h = doneView.querySelector('h2');
    h.setAttribute('tabindex', '-1');
    h.focus();
  }
})();
