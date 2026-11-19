document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && document.activeElement) document.activeElement.blur();
});


(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = form.querySelector('.status');
  var name = form.elements['name'], email = form.elements['email'];

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var okName = name.value.trim().length > 1;
    var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    name.setAttribute('aria-invalid', String(!okName));
    email.setAttribute('aria-invalid', String(!okEmail));
    status.className = 'status';
    if (!okName || !okEmail) {
      status.className = 'status err';
      status.textContent = 'Please enter your full name and a valid email address.';
      return;
    }
    
    status.textContent = 'Thank you. We will get back to you shortly.';
    form.reset();
  });
})();


var play = document.querySelector('.play');
if (play) play.addEventListener('click', function () {
  
});
