(function () {
  'use strict';
  var root = document.getElementById('ec');
  if (!root) return;

  var DG = document.getElementById('ec-dg'), LIST = document.getElementById('ec-steps'),
      PREV = document.getElementById('ec-p'), NEXT = document.getElementById('ec-n'),
      BAR = document.getElementById('ec-bar'),
      TOGGLE = root.querySelectorAll('.e2-toggle button');

  var INTERVAL = parseInt(root.getAttribute('data-interval'), 10) || 5000;   /* ms per module */
  var TICK = 100;

  /* x,y = top-left of each box in the 760x384 diagram; links = edges to the previous box in the path */
  var MODS = [
    { n: 'KYVC', sub: 'Know your counterparties', x: 0, y: 0,
      mod: 'Verify the businesses you work with before they enter your finance and compliance processes.',
      con: 'Verified counterparty details could carry into e-invoicing, so every invoice starts from a record you already trust.',
      go: [['Explore', 'kyvc.html']] },
    { n: 'IAS', sub: 'E-Invoicing', x: 280, y: 0,
      mod: 'Create, manage and report invoices with accounting, approvals and Peppol-ready e-invoicing built in.',
      con: 'Invoice data can stay consistent with the counterparty records verified in KYVC.',
      go: [['Explore UAE', 'e-invoicing.html'], ['Explore Oman', 'oman-e-invoicing.html']] },
    { n: 'IFRS-16', sub: 'Lease Management', x: 560, y: 0,
      mod: 'Automate lease calculations, schedules and disclosures to stay compliant with IFRS 16.',
      con: 'Lease entries can sit alongside invoicing and other modules in one connected reporting view.',
      go: [['Explore', 'ifrs.html']] },
    { n: 'DMG', sub: 'Explore Module', x: 560, y: 150,
      mod: 'Keep finance and compliance documents organised, searchable and easy to retrieve.',
      con: 'Documents can stay linked to the invoices, leases and counterparties they belong to.',
      go: [['Enquire', '#contact']] },
    { n: 'GPS', sub: 'Explore Module', x: 280, y: 150,
      mod: 'Manage guarantees, prepayments and security deposits with IFRS 9 compliant treatment.',
      con: 'Balances and schedules can connect with the rest of your accounting records.',
      go: [['Enquire', '#contact']] },
    { n: 'TM', sub: 'Explore Module', x: 0, y: 150,
      mod: 'Plan, assign and follow up on finance and compliance tasks across teams.',
      con: 'Tasks can be tied to the modules where the work actually happens.',
      go: [['Enquire', '#contact']] },
    { n: 'Coming Soon', sub: 'Room to grow', x: 0, y: 300, soon: 1,
      mod: 'A flexible space for WITSYNC upcoming modules.',
      con: 'New modules can plug into the same connected ecosystem as they launch.',
      go: [] }
  ];
  /* edge i joins module i and module i+1 (dotted green path through the grid) */
  var EDGES = ['M200 42H280', 'M480 42H560', 'M660 84V150', 'M560 192H480', 'M280 192H200', 'M100 234V300'];
  var BW = 200, BH = 84;
  var TINT = ['green', 'lav', 'sky', 'green', 'lav', 'sky', null];
  var PAL = { green: ['#F1F7EA', '#DCEBCB', '#6FAE4F'], lav: ['#F1EFFA', '#D9D2F1', '#7A64D0'], sky: ['#EAF3F8', '#C4DDEA', '#4598C1'] };  /* soft, strong, accent */
  var DEFAULT_ACCENT = '#0579c5';
  function accent(i) { return TINT[i] ? PAL[TINT[i]][2] : DEFAULT_ACCENT; }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mode = 'mod', idx = 0, elapsed = 0, timer = null;
  var userPlay = !reduce, hovering = false, focusing = false, inView = false;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function draw() {
    var h = '<defs>', i, k, ac = accent(idx);
    for (k in PAL) {
      h += '<linearGradient id="ec-s-' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="' + PAL[k][0] + '"/></linearGradient>' +
           '<linearGradient id="ec-a-' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + PAL[k][0] + '"/><stop offset="1" stop-color="' + PAL[k][1] + '"/></linearGradient>';
    }
    h += '</defs>';
    for (i = 0; i < EDGES.length; i++) {
      var on = mode === 'con' ? (i === idx || i === idx - 1) : (i === idx - 1);   /* connections: both neighbours; modules: the link into this module */
      h += '<path class="ec-ed' + (on ? ' on' : '') + '" d="' + EDGES[i] + '"' + (on ? ' style="stroke:' + ac + '"' : '') + '/>';
    }
    for (i = 0; i < MODS.length; i++) {
      var m = MODS[i], cls = 'ec-nd' + (m.soon ? ' soon' : '');
      if (i === idx) cls += ' on';
      else if (mode === 'con' && (i === idx - 1 || i === idx + 1)) cls += ' nb';
      var t = TINT[i], st = '';
      if (t) st = i === idx ? 'fill:url(#ec-a-' + t + ');stroke:' + PAL[t][2] + ';stroke-width:1.6'
                : (cls.indexOf(' nb') > -1 ? 'fill:url(#ec-s-' + t + ');stroke:' + PAL[t][2] + ';stroke-opacity:.8'
                : 'fill:url(#ec-s-' + t + ');stroke:' + PAL[t][2] + ';stroke-opacity:.35');
      h += '<g class="ec-g" data-i="' + i + '" tabindex="-1">' +
           '<rect class="' + cls + '"' + (st ? ' style="' + st + '"' : '') + ' x="' + m.x + '" y="' + m.y + '" width="' + BW + '" height="' + BH + '" rx="8"/>' +
           '<text class="ec-no" style="fill:' + accent(i) + '" x="' + (m.x + 16) + '" y="' + (m.y + 26) + '">' + (i + 1) + '</text>' +
           '<text class="ec-tt" x="' + (m.x + 16) + '" y="' + (m.y + 52) + '">' + esc(m.n) + '</text>' +
           '<text class="ec-ts" x="' + (m.x + 16) + '" y="' + (m.y + 70) + '">' + esc(m.sub) + '</text></g>';
    }
    DG.innerHTML = h;

    LIST.innerHTML = MODS.map(function (m, k) {
      var cur = k === idx;
      var links = cur && m.go.length ? '<span class="ec-go">' + m.go.map(function (g) {
        return '<a href="' + g[1] + '">' + g[0] + ' <span aria-hidden="true">→</span></a>'; }).join('') + '</span>' : '';
      return '<li' + (cur ? ' class="cur" aria-current="step"' : '') + '><span>' + (k + 1) + '.</span>' +
             '<button type="button" data-i="' + k + '"><b>' + esc(m.n) + '</b></button>' +
             (cur ? '<p>' + esc(mode === 'con' ? m.con : m.mod) + links + '</p>' : '') + '</li>';
    }).join('');

    Array.prototype.forEach.call(TOGGLE, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === mode ? 'true' : 'false'); });
    PREV.disabled = false; NEXT.disabled = false;
  }

  function go(i, m, fromUser) {
    var wrapped = false;
    if (i >= MODS.length) { i = 0; m = (m || mode) === 'mod' ? 'con' : 'mod'; wrapped = true; }
    else if (i < 0) { i = MODS.length - 1; m = (m || mode) === 'mod' ? 'con' : 'mod'; wrapped = true; }
    idx = i; if (m) mode = m;
    elapsed = 0; setBar(0); draw();
    return wrapped;
  }

  function setBar(p) { if (BAR) BAR.style.background = accent(idx); if (BAR) BAR.style.transform = 'scaleX(' + Math.min(1, p) + ')'; }

  function running() { return userPlay && !hovering && !focusing && inView && !document.hidden; }
  function tick() {
    if (!running()) return;
    elapsed += TICK; setBar(elapsed / INTERVAL);
    if (elapsed >= INTERVAL) go(idx + 1);
  }
  function startTimer() { if (!timer) timer = setInterval(tick, TICK); }

  /* ---- manual controls: still work, autoplay just carries on from the new spot ---- */
  PREV.addEventListener('click', function () { go(idx - 1); });
  NEXT.addEventListener('click', function () { go(idx + 1); });
  Array.prototype.forEach.call(TOGGLE, function (b) { b.addEventListener('click', function () { go(idx, b.getAttribute('data-m')); }); });
  LIST.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return;
    var i = +b.getAttribute('data-i'); go(i);
    var nb = LIST.querySelector('button[data-i="' + i + '"]'); if (nb) nb.focus();   /* list is re-rendered: keep keyboard focus */
  });
  DG.addEventListener('click', function (e) { var g = e.target.closest('.ec-g'); if (g) go(+g.getAttribute('data-i')); });

  /* ---- pause while the reader is interacting / not looking ---- */
  root.addEventListener('mouseenter', function () { hovering = true; });
  root.addEventListener('mouseleave', function () { hovering = false; });
  root.addEventListener('focusin', function (e) { focusing = !!(e.target.matches && e.target.matches(':focus-visible')); });   /* only keyboard focus pauses; a mouse click must not */
  root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) focusing = false; });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: 0.35 }).observe(root);
  } else { inView = true; }

  draw(); startTimer();
})();
