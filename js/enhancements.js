(function(){
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var nav = document.querySelector('nav');
  if (nav) {
    var onScroll = function(){ nav.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive:true});
  }

  var nums = document.querySelectorAll('.nums b');
  if (nums.length && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, m = el.textContent.match(/^(\d+)(.*)$/);
        if (!m) return;
        var end = +m[1], suffix = m[2], start = null, dur = 1100;
        (function tick(t){
          start = start || t;
          var p = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(end * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        })(performance.now());
      });
    }, {threshold:.6});
    nums.forEach(function(n){ io.observe(n); });
  }

  var box = document.querySelector('.vbox');
  if (box) {
    var video = box.querySelector('.vbox-video'), btn = box.querySelector('.play');
    if (video && btn) {
      btn.addEventListener('click', function(){
        video.hidden = false;
        box.classList.add('playing');
        video.preload = 'auto';
        var p = video.play();
        if (p && p.catch) p.catch(function(){ });
      });
      video.addEventListener('ended', function(){
        box.classList.remove('playing');
        video.hidden = true;
        video.currentTime = 0;
      });
    }
  }

  var acc = document.querySelector('.eco-acc');
  if (acc) {
    var panels = [].slice.call(acc.querySelectorAll('.eco-p:not(.soon)'));
    var canHover = window.matchMedia('(hover:hover) and (min-width:901px)');
    var timer = null;
    var openPanel = function (p) {
      panels.forEach(function (x) {
        var on = x === p;
        x.classList.toggle('is-open', on);
        x.querySelector('.eco-btn').setAttribute('aria-expanded', on ? 'true' : 'false');
        x.querySelector('.eco-go').tabIndex = on ? 0 : -1;
      });
    };
    panels.forEach(function (p) {
      var b = p.querySelector('.eco-btn');
      b.addEventListener('click', function () { openPanel(p); });
      b.addEventListener('focus', function () { openPanel(p); });
      p.addEventListener('mouseenter', function () {
        if (!canHover.matches || p.classList.contains('is-open')) return;
        clearTimeout(timer); timer = setTimeout(function () { openPanel(p); }, 90); 
      });
      p.addEventListener('mouseleave', function () { clearTimeout(timer); });
    });
  }
})();