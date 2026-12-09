(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };

  var dg = $('#e2-dg');
  if (dg) {
    var TA = dg.getAttribute('data-ta') || 'FTA', TAN = dg.getAttribute('data-tan') || 'Federal Tax Authority';
    var N = { sup: [0, 0, 192, 90, 'C1', 'Supplier', ['Creates the invoice']], sml: [264, 10, 190, 72, '', 'SML · SMP', ['Address registry and capability', 'lookup'], 1],
      buy: [526, 0, 192, 90, 'C4', 'Buyer', ['Receiver']], snd: [0, 148, 192, 90, 'C2', 'Sender ASP', ['Peppol-certified service provider']],
      op: [264, 165, 190, 72, '', 'OpenPeppol network', ['XML invoice data'], 1], rcv: [526, 148, 192, 90, 'C3', 'Receiver ASP', ['Peppol-certified service provider']],
      fta: [264, 327, 190, 90, 'C5', TA, [TAN]] };
    var E = { sup: ['M96 90V148', 'Invoice data', 108, 124], look: ['M182 148C190 70 215 46 264 46', 'Lookup', 222, 108], op1: ['M192 201H264'], op2: ['M454 201H526'],
      buy: ['M622 148V90', 'Invoice data', 634, 124], mls: ['M545 240C460 305 260 305 180 240', 'MLS', 355, 282], tl: ['M96 238V345Q96 377 129 377H264', 'TDD', 106, 318],
      tr: ['M622 238V345Q622 377 589 377H454', 'TDD', 636, 318], ret: ['M96 148V90'] };
    var SP = "The supplier sends invoice data from IAS to its sender ISP";
    var FLOW = {
      ok: [['Invoice data sent', SP, ['sup', 'snd'], ['sup']], ['Invoice validation', 'The Sender ASP validates the invoice before it is exchanged', ['snd'], [], 'ok'],
        ['Capability lookup', "The SML address registry points to the buyer's SMP, which confirms what the receiving endpoint can accept.", ['snd', 'sml'], ['look']],
        ['XML invoice exchanged', 'The XML invoice travels over the OpenPeppol network to the Receiver ASP.', ['snd', 'op', 'rcv'], ['op1', 'op2']],
        ['Delivered to buyer', 'The Receiver ASP validates the invoice and delivers it to the buyer.', ['rcv', 'buy'], ['buy']],
        ['Message level status', 'The Receiver ASP returns a Message Level Status (MLS) to the Sender ASP.', ['snd', 'rcv'], ['mls']],
        ['Tax data document reported', 'The Tax Data Document (TDD) is reported to the ' + TA + '.', ['snd', 'rcv', 'fta'], ['tl', 'tr']]],
      bad: [['Invoice data sent', SP, ['sup', 'snd'], ['sup']], ['Validation unsuccessful', 'The Sender ASP finds errors during validation, so the invoice is not exchanged.', [], [], 'fail'],
        ['Returned for correction', 'The invoice is returned to the supplier so the errors can be corrected and resubmitted.', [], ['ret'], 'fail']]
    };
    var mode = 'ok', idx = 0, ol = $('#e2-steps'), prev = $('#e2-sp'), next = $('#e2-sn');
    var draw = function () {
      var s = FLOW[mode][idx], on = s[2], eon = s[3], st = s[4], h = '<defs><marker id="ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#0579c5" stroke-width="1.6"/></marker><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#8c1c1c" stroke-width="1.6"/></marker></defs>';
      Object.keys(E).forEach(function (k) {
        var e = E[k], a = eon.indexOf(k) > -1, cls = a ? (k === 'ret' ? 'bad' : 'on') : '';
        if (k === 'ret' && !a) return;
        if (k === 'sup' && eon.indexOf('ret') > -1) return; /* base line hidden while return arrow shows */
        h += '<path class="ed ' + cls + '" d="' + e[0] + '"/>';
        if (e[1]) h += '<text class="lb' + (a ? ' on' : '') + '" x="' + e[2] + '" y="' + e[3] + '">' + e[1] + '</text>';
      });
      Object.keys(N).forEach(function (k) {
        var n = N[k], c = 'nd' + (n[7] ? ' dash' : '') + (on.indexOf(k) > -1 ? ' on' : '') + (k === 'snd' && st === 'fail' ? ' fail' : '');
        h += '<rect class="' + c + '" x="' + n[0] + '" y="' + n[1] + '" width="' + n[2] + '" height="' + n[3] + '" rx="8"/>';
        var tx = n[0] + 14, y = n[1] + 22;
        if (n[4]) { h += '<text class="tg" x="' + tx + '" y="' + y + '">' + n[4] + '</text>'; y += 18; } else y += 4;
        h += '<text class="tt" x="' + tx + '" y="' + y + '">' + n[5] + '</text>';
        n[6].forEach(function (t, i) { h += '<text class="ts" x="' + tx + '" y="' + (y + 18 + i * 15) + '">' + t + '</text>'; });
      });
      if (st) h += '<rect class="bg ' + st + '" x="6" y="132" width="' + (st === 'ok' ? 66 : 104) + '" height="20" rx="10"/><text class="bt" x="16" y="146">' + (st === 'ok' ? 'Validated' : 'Validation failed') + '</text>';
      dg.innerHTML = h;
      ol.innerHTML = FLOW[mode].map(function (t, i) { return '<li' + (i === idx ? ' class="cur"' : '') + '><span>' + (i + 1) + '.</span><b>' + t[0] + '</b>' + (i === idx ? '<p>' + t[1] + '</p>' : '') + '</li>'; }).join('');
      prev.disabled = idx === 0; next.disabled = idx === FLOW[mode].length - 1;
    };
    prev.addEventListener('click', function () { if (idx > 0) { idx--; draw(); } });
    next.addEventListener('click', function () { if (idx < FLOW[mode].length - 1) { idx++; draw(); } });
    document.querySelectorAll('.e2-toggle button').forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.dataset.m; idx = 0;
        document.querySelectorAll('.e2-toggle button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        draw();
      });
    });
    draw();
  }

  var track = $('#e2-track');
  var lb = $('#e2-lb');
  if (track) {
    var cards = [].slice.call(track.children), act = 2, mq = window.matchMedia('(min-width:1101px)');
    var CN = cards.length, prevD = [];
    var dist = function (i) {
      var d = ((i - act) % CN + CN) % CN;           /* 0..N-1 */
      if (d > CN / 2) d -= CN;                      /* shortest way round (loop) */
      return Math.max(-3, Math.min(3, d));
    };
    var layout = function () {
      if (!mq.matches) { track.classList.remove('cf'); cards.forEach(function (c) { c.removeAttribute('data-d'); }); prevD = []; return; }
      track.classList.add('cf');
      var jumped = [];
      cards.forEach(function (c, i) {
        var d = dist(i);
        /* card wrapping from one hidden edge to the other: move it without animating */
        if (prevD[i] !== undefined && Math.abs(d - prevD[i]) > 3) { c.style.transition = 'none'; jumped.push(c); }
        c.setAttribute('data-d', d); prevD[i] = d;
      });
      if (jumped.length) { void track.offsetWidth; jumped.forEach(function (c) { c.style.transition = ''; }); }
    };
    var step = function (d) {
      if (track.classList.contains('cf')) { act = ((act + d) % CN + CN) % CN; layout(); }
      else {
        var c = track.firstElementChild, max = track.scrollWidth - track.clientWidth - 4;
        if (d > 0 && track.scrollLeft >= max) track.scrollTo({ left: 0, behavior: 'smooth' });
        else if (d < 0 && track.scrollLeft <= 4) track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
        else track.scrollBy({ left: d * (c.offsetWidth + 16), behavior: 'smooth' });
      }
    };
    $('#e2-cp').addEventListener('click', function () { step(-1); });
    $('#e2-cn').addEventListener('click', function () { step(1); });
    if (mq.addEventListener) mq.addEventListener('change', layout); else if (mq.addListener) mq.addListener(layout);
    layout();

    if (lb && lb.showModal) {
      track.addEventListener('click', function (e) {
        var card = e.target.closest('.e2-cc'); if (!card) return;
        if (track.classList.contains('cf') && card.getAttribute('data-d') !== '0') { act = cards.indexOf(card); layout(); return; }
        var b = e.target.closest('.e2-zoom'); if (!b) return;
        var im = b.querySelector('img');
        $('#e2-lbi').src = im.src; $('#e2-lbi').alt = im.alt;
        $('#e2-lbt').textContent = $('h4', card).textContent; $('#e2-lbp').textContent = $('p', card).textContent;
        lb.showModal();
      });
      lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    }
  }

  var acc = document.getElementById('ei-acc');
  if (acc) {
    acc.addEventListener('click', function (e) {
      var btn = e.target.closest('button[aria-expanded]');
      if (!btn) return;
      var item = btn.closest('.ei-q'), willOpen = !item.classList.contains('open');
      acc.querySelectorAll('.ei-q.open').forEach(function (q) { q.classList.remove('open'); q.querySelector('button').setAttribute('aria-expanded', 'false'); });
      if (willOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  }

  var flow = $('.ei-flow'), wrapEl = $('.ei-flowwrap');
  if (flow && wrapEl) {
    var fit = function () {
      var s = Math.min(1, wrapEl.clientWidth / 460);
      flow.style.transform = s < 1 ? 'scale(' + s + ')' : '';
      wrapEl.style.height = s < 1 ? Math.ceil(540 * s) + 'px' : '';
    };
    fit(); window.addEventListener('resize', fit);
  }
})();