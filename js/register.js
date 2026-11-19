(function () {
  var form = document.getElementById('register-form');
  if (!form) return;

  var status = form.querySelector('.r-status');
  var submit = form.querySelector('.r-submit');
  var file = document.getElementById('cert');
  var fileBtn = document.getElementById('cert-btn');
  var fileName = document.getElementById('cert-name');
  var fileBox = form.querySelector('.r-file');
  var fileErr = document.getElementById('cert-err');
  var DEFAULT_NAME = fileName.textContent;
  var MAX = 10 * 1024 * 1024;
  var OK_EXT = /\.(doc|docx|pdf|zip)$/i;

  function setErr(field, msg) {            
    var p = field.querySelector('.r-err');
    var input = field.querySelector('.r-in');
    if (msg) { p.textContent = msg; p.hidden = false; } else { p.hidden = true; }
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function fieldOf(el) { return el.closest('.r-field'); }

  
  fileBtn.addEventListener('click', function () { file.click(); });
  function checkFile() {
    var f = file.files[0];
    if (!f) { fileName.textContent = DEFAULT_NAME; fileBox.classList.remove('has', 'bad'); fileErr.hidden = false; return false; }
    var ok = OK_EXT.test(f.name) && f.size <= MAX;
    fileName.textContent = f.name;
    fileBox.classList.toggle('has', ok);
    fileBox.classList.toggle('bad', !ok);
    fileErr.hidden = ok;
    return ok;
  }
  file.addEventListener('change', checkFile);

  var rules = {
    country: function (v) { return v ? '' : 'Select your country of incorporation.'; },
    address: function (v) { return v.trim().length > 4 ? '' : 'Enter the registered address.'; },
    entity: function (v) { return v.trim().length > 1 ? '' : 'Enter the legal entity name.'; },
    gaap: function (v) { return v ? '' : 'Select the primary applicable GAAP.'; },
    pname: function (v) { return v.trim().length > 1 ? '' : "Enter the authorised person's name."; },
    designation: function (v) { return v.trim().length > 1 ? '' : 'Enter the designation.'; },
    gender: function (v) { return v ? '' : 'Select a gender.'; },
    dob: function (v) {
      if (!v) return 'Enter a valid date of birth.';
      var d = new Date(v), now = new Date(), age = now.getFullYear() - d.getFullYear();
      if (isNaN(d) || d > now) return 'Enter a valid date of birth.';
      return age >= 18 ? '' : 'Must be 18 or older.';
    },
    pemail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.'; }
  };

  
  var mq = window.matchMedia ? window.matchMedia('(max-width:1100px)') : { matches: false };
  var secs = Array.prototype.slice.call(form.querySelectorAll('.r-sec'));
  var meta = document.getElementById('r-stepmeta');
  var bars = form.querySelectorAll('.r-prog i');
  var nav = form.querySelector('.r-nav');
  var back = form.querySelector('.r-back');
  var next = form.querySelector('.r-next');
  var TITLES = ['Company details', 'Authorised person', 'Verification'];
  var STEP_FIELDS = [['country', 'address', 'entity', 'gaap'], ['pname', 'designation', 'gender', 'dob', 'pemail']];
  var secLast = secs[secs.length - 1];
  var step = 0;

  function wizard() { return !!mq.matches; }

  function showStep(n) {
    step = Math.max(0, Math.min(secs.length - 1, n));
    secs.forEach(function (s, i) { s.classList.toggle('cur', i === step); });
    if (meta) meta.innerHTML = 'Step ' + (step + 1) + '/' + secs.length + ' \u00B7 <b>' + TITLES[step] + '</b>';
    Array.prototype.forEach.call(bars, function (b, i) { b.classList.toggle('on', i <= step); });
    back.hidden = step === 0;
    next.hidden = step === secs.length - 1;
    nav.classList.toggle('last', step === secs.length - 1);
    placeSubmit();
  }

  
  function placeSubmit() {
    if (wizard()) { if (submit.parentNode !== nav) nav.appendChild(submit); }
    else if (submit.parentNode !== secLast) secLast.insertBefore(submit, status);
  }

  function validateStep(n) {
    var ok = true, first = null;
    (STEP_FIELDS[n] || []).forEach(function (name) {
      var el = form.elements[name];
      var msg = rules[name](el.value);
      setErr(fieldOf(el), msg);
      if (msg) { ok = false; first = first || el; }
    });
    if (n === 1) {
      var adminOk = !!form.querySelector('input[name="admin"]:checked');
      setErr(fieldOf(form.querySelector('input[name="admin"]')), adminOk ? '' : 'Choose Yes or No.');
      if (!adminOk) { ok = false; first = first || form.querySelector('input[name="admin"]'); }
    }
    if (first && first.focus) first.focus();
    return ok;
  }

  next.addEventListener('click', function () { if (validateStep(step)) showStep(step + 1); });
  back.addEventListener('click', function () { showStep(step - 1); });
  if (mq.addEventListener) mq.addEventListener('change', function () { showStep(step); });
  showStep(0);

  
  function validate() {
    var ok = true, first = null;
    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      var msg = rules[name](el.value);
      setErr(fieldOf(el), msg);
      if (msg) { ok = false; first = first || el; }
    });

    var adminField = fieldOf(form.querySelector('input[name="admin"]'));
    var adminOk = !!form.querySelector('input[name="admin"]:checked');
    setErr(adminField, adminOk ? '' : 'Choose Yes or No.');
    if (!adminOk) { ok = false; first = first || form.querySelector('input[name="admin"]'); }

    if (!checkFile()) { ok = false; first = first || fileBtn; }

    ['c1', 'c2', 'c3'].forEach(function (n) {
      var el = form.elements[n], f = fieldOf(el);
      f.querySelector('.r-err').hidden = el.checked;
      if (!el.checked) { ok = false; first = first || el; }
    });

    if (first) {
      if (wizard()) {                         
        var i = secs.indexOf(first.closest('.r-sec'));
        if (i > -1) showStep(i);
      }
      if (first.focus) first.focus();
    }
    return ok;
  }

  
  form.addEventListener('input', function (e) {
    var el = e.target, name = el.name;
    if (rules[name]) setErr(fieldOf(el), rules[name](el.value));
    if (name === 'admin') setErr(fieldOf(el), '');
    if (/^c[123]$/.test(name)) fieldOf(el).querySelector('.r-err').hidden = el.checked;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (wizard() && step < secs.length - 1) { next.click(); return; }   
    status.className = 'r-status';
    status.textContent = '';
    if (!validate()) {
      status.className = 'r-status err';
      status.textContent = 'Fix the highlighted fields and try again.';
      return;
    }

    submit.disabled = true;
    status.textContent = 'Submitting your registration\u2026';

    
    
    
    
    setTimeout(function () {
      status.textContent = 'Demo only: connect this form to your registration service.';
      submit.disabled = false;
    }, 900);
  });
})();