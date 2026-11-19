(function () {
  
  var HEAD_LEFT = 'Title', HEAD_RIGHT = 'Resources No.';

  var data = window.RESOURCE_DATA || [], flags = window.RESOURCE_FLAGS || {};
  var id = new URLSearchParams(location.search).get('id') || (data[0] && data[0].id);
  var r = null; for (var i = 0; i < data.length; i++) if (data[i].id === id) { r = data[i]; break; }

  function $(s) { return document.getElementById(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  $('rd-back').addEventListener('click', function (e) {
    if (document.referrer && document.referrer.indexOf('resources.html') > -1 && history.length > 1) { e.preventDefault(); history.back(); }
  });

  if (!r) {
    document.title = 'Resource not found | WITSYNC';
    $('rd-title').textContent = 'Resource not found';
    document.querySelector('.rd-herorow .rd-pills').hidden = true;
    $('rd-body').innerHTML = '<p class="rd-missing">We could not find this resource. <a href="resources.html">Back to all resources</a></p>';
    return;
  }

  document.title = r.no + ' | Resources | WITSYNC';
  $('rd-title').textContent = r.title;
  $('rd-no').textContent = 'Resource No: ' + r.no;
  $('rd-country').innerHTML = '<span class="rs-flag" aria-hidden="true">' + (flags[r.country] || flags.Global || '') + '</span>' + esc(r.country);
  $('rd-th1').textContent = HEAD_LEFT; $('rd-th2').textContent = HEAD_RIGHT;

  function chip(v) { return '<span class="rd-chip">' + esc(v) + '</span>'; }
  var rows = [['Category', chip(r.category)], ['Written By', chip(r.writtenBy)], ['Effective Date', chip(r.date)],
              ['Short Brief', '<span class="rd-brief">' + esc(r.brief) + '</span>'],
              ['Group', chip(r.group)], ['Sub-Category', chip(r.sub)], ['Designation', chip(r.designation)]];
  $('rd-info').innerHTML = rows.map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td></tr>'; }).join('');

  function empty(colspan) {
    return '<tr class="rd-emptyrow"><td class="rd-empty" colspan="' + colspan + '"><div class="rd-empty-in"><span class="rd-empty-ic" aria-hidden="true">' +
      '<svg viewBox="0 0 40 40" fill="none" stroke="#5A6B85" stroke-width="1.6" stroke-linejoin="round"><path d="M8 14l12-6 12 6v12l-12 6-12-6z"/><path d="M8 14l12 6 12-6M20 20v12"/></svg></span>No data found</div></td></tr>';
  }

  $('rd-sections').innerHTML = (r.sections && r.sections.length) ? r.sections.map(function (s, k) {
    return '<tr><td>' + pad(k + 1) + '</td><td>' + esc(s.name) + '</td><td><ul class="rd-points">' +
      (s.points || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></td></tr>';
  }).join('') : empty(3);
  $('rd-docs').innerHTML = (r.docs && r.docs.length) ? r.docs.map(function (d, k) {
    var name = typeof d === 'string' ? d : d.name, url = (typeof d === 'object' && d.url) || '#';
    return '<tr><td>' + pad(k + 1) + '</td><td>' + esc(name) + '</td><td><div class="rd-docbtns">' +
      '<a href="' + esc(url) + '" target="_blank" rel="noopener">View</a><a href="' + esc(url) + '" download>Download</a></div></td></tr>';
  }).join('') : empty(3);

  $('rd-refs').innerHTML = (r.refs && r.refs.length) ? r.refs.map(function (x, k) {
    return '<tr><td>' + pad(k + 1) + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.text || '') + '</td></tr>';
  }).join('') : empty(3);
  var btn = $('rd-share-btn'), menu = $('rd-share-menu'), toast = $('rd-toast');
  var url = location.href, text = r.no + ' · ' + r.title;
  menu.querySelector('[data-share=email]').href = 'mailto:?subject=' + encodeURIComponent(text) + '&body=' + encodeURIComponent(url);
  menu.querySelector('[data-share=whatsapp]').href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url);
  menu.querySelector('[data-share=linkedin]').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url);
  function setMenu(open) { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(menu.hidden); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.rd-share')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  menu.addEventListener('click', function (e) {
    var t = e.target.closest('[data-share]'); if (!t) return;
    if (t.getAttribute('data-share') === 'copy') {
      var done = function () { toast.textContent = 'Link copied'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, done);
      else { var ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (x) {} ta.remove(); done(); }
    }
    setMenu(false);
  });

  
  
  $('rd-pdf').addEventListener('click', function () {
    if (r.pdf) { var a = document.createElement('a'); a.href = r.pdf; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); }
    else window.print();
  });
})();
