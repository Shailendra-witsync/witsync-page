


(function () {
  var BASE = [
    { title: 'The Transfer Pricing Guidelines', country: 'Saudi Arabia', group: 'Transfer Pricing', category: 'The ZATCA Authority', sub: 'Guidelines', brief: 'The Zakat, Tax, and Customs Authority (\u201cZATCA\u201d, \u201cAuthority\u201d) has issued this Guide for the purpose of clarifying certain tax treatments concerning the implementation of Transfer Pricing in the Kingdom of Saudi Arabia.' },
    { title: 'Italy vs SATA Sud S.p.A.', country: 'Global', group: 'Transfer Pricing', category: 'Case Laws', sub: 'Case Law on lack of documentation', brief: 'This case relates to the disallowance of deductions where transfer pricing documentation was missing.' },
    { title: 'Cabinet Resolution No. (91) of 2023 Concerning the Amendment of Cabinet Resolution No. (52)', country: 'United Arab Emirates', group: 'Value Added Tax (VAT)', category: 'FTA Public Clarifications', sub: 'VATP034', brief: 'Electronic Products purchased for resale and the related input VAT treatment.' },
    { title: 'The Authority\u2019s Policy on Transfer Pricing Adjustments', country: 'Global', group: 'Transfer Pricing', category: 'Case Laws', sub: 'Case Law on lack of documentation', brief: 'This case relates to the policy followed by the authority on year-end adjustments.' },
    { title: 'Country-by-Country Reporting (CBCR)', country: 'United Arab Emirates', group: 'Country-by-Country Reporting (CBCR)', category: 'CBCR Reporting Directives', sub: 'CABINET RESOLUTION No. 44', brief: 'This refers to the amended Cabinet Resolution on notification and filing duties for multinational groups.' },
    { title: 'Corporate Tax Law: Qualifying Free Zone Persons', country: 'United Arab Emirates', group: 'Corporate Tax', category: 'FTA Public Clarifications', sub: 'CTP002', brief: 'Clarifies the conditions a free zone person must meet to be taxed at the zero rate.' },
    { title: 'Place of Supply of Digital Services', country: 'Saudi Arabia', group: 'Value Added Tax (VAT)', category: 'The ZATCA Authority', sub: 'Guidelines', brief: 'Explains how the place of supply is decided for services delivered electronically.' },
    { title: 'IFRS 16 Leases: Lease Modifications', country: 'Global', group: 'IFRS', category: 'Standards', sub: 'IFRS 16', brief: 'Explains the accounting for lease modifications and remeasurement of the lease liability.' }
  ];
  var DATA = [], N = 36;
  for (var i = 0; i < N; i++) {
    var b = BASE[i % BASE.length], no = 31 - i;
    DATA.push({
      title: b.title, no: 'RS' + String(Math.max(no, 1)).padStart(3, '0') + '/2026',
      country: b.country, group: b.group, category: b.category, sub: b.sub,
      date: '2021-11-01', brief: b.brief
    });
  }

  
  var FLAGS = {
    'United Arab Emirates': '<svg viewBox="0 0 26 26"><rect width="26" height="9" fill="#00732F"/><rect y="8.67" width="26" height="8.67" fill="#fff"/><rect y="17.33" width="26" height="8.67" fill="#000"/><rect width="8" height="26" fill="#FF0000"/></svg>',
    'Saudi Arabia': '<svg viewBox="0 0 26 26"><rect width="26" height="26" fill="#1E9E4A"/><path d="M6.5 10h13M7.5 13.2h11" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="M6.5 18h13" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
    'India': '<svg viewBox="0 0 26 26"><rect width="26" height="9" fill="#FF9933"/><rect y="8.67" width="26" height="8.67" fill="#fff"/><rect y="17.33" width="26" height="8.67" fill="#138808"/><circle cx="13" cy="13" r="2.4" fill="none" stroke="#000080" stroke-width="1"/></svg>',
    'Global': '<svg viewBox="0 0 26 26" fill="none" stroke="#2A9BD6" stroke-width="1.5"><circle cx="13" cy="13" r="9"/><ellipse cx="13" cy="13" rx="4" ry="9"/><path d="M4 13h18M5.5 8h15M5.5 18h15"/></svg>'
  };

  var state = { q: '', f: { country: '', group: '', category: '', sub: '', title: '' }, page: 1, per: 10 };
  var body = document.getElementById('rs-body');
  var pager = document.getElementById('rs-pager');
  var count = document.getElementById('rs-count');
  var search = document.getElementById('rs-q');
  var resetBtn = document.getElementById('rs-reset');
  var selects = Array.prototype.slice.call(document.querySelectorAll('.rs-sel select'));

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function fillSelects() {
    selects.forEach(function (sel) {
      var key = sel.getAttribute('data-key');
      var seen = {}, vals = [];
      DATA.forEach(function (r) { if (!seen[r[key]]) { seen[r[key]] = 1; vals.push(r[key]); } });
      vals.sort();
      vals.forEach(function (v) { var o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); });
    });
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    return DATA.filter(function (r) {
      for (var k in state.f) if (state.f[k] && r[k] !== state.f[k]) return false;
      if (!q) return true;
      return [r.no, r.country, r.category, r.title, r.group, r.sub].join(' ').toLowerCase().indexOf(q) > -1;
    });
  }

  function flag(c) {
    return '<span class="rs-flag" aria-hidden="true">' + (FLAGS[c] || FLAGS.Global) + '</span>';
  }

  function row(r) {
    return '<tr>' +
      '<td data-label="Title"><a class="rs-link rs-clamp" href="' + esc(r.url || '#') + '" title="' + esc(r.title) + '">' + esc(r.title) + '</a></td>' +
      '<td data-label="Resources No.">' + esc(r.no) + '</td>' +
      '<td data-label="Country"><span class="rs-country">' + flag(r.country) + '<span>' + esc(r.country) + '</span></span></td>' +
      '<td data-label="Group"><span class="rs-clamp">' + esc(r.group) + '</span></td>' +
      '<td data-label="Category"><span class="rs-clamp">' + esc(r.category) + '</span></td>' +
      '<td data-label="Sub-Category"><span class="rs-clamp" title="' + esc(r.sub) + '">' + esc(r.sub) + '</span></td>' +
      '<td data-label="Effective Date"><span class="rs-date">' + esc(r.date) + '</span></td>' +
      '<td data-label="Short Brief"><span class="rs-brief rs-clamp" tabindex="0" data-full="' + esc(r.brief) + '">' + esc(r.brief) + '</span></td>' +
      '</tr>';
  }

  function pageList(cur, total) {
    var out = [], add = function (n) { out.push(n); };
    if (total <= 6) { for (var i = 1; i <= total; i++) add(i); return out; }
    if (cur <= 3) { add(1); add(2); add(3); add('…'); add(total); return out; }
    if (cur >= total - 2) { add(1); add('…'); add(total - 2); add(total - 1); add(total); return out; }
    add(1); add('…'); add(cur - 1); add(cur); add(cur + 1); add('…'); add(total); return out;
  }

  var PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  var NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  function render() {
    var rows = filtered();
    var total = Math.max(1, Math.ceil(rows.length / state.per));
    if (state.page > total) state.page = total;
    var start = (state.page - 1) * state.per;
    var slice = rows.slice(start, start + state.per);

    body.innerHTML = slice.length ? slice.map(row).join('')
      : '<tr class="rs-empty"><td colspan="8">No resources match your search or filters.</td></tr>';

    count.textContent = rows.length
      ? 'Showing ' + (start + 1) + ' to ' + (start + slice.length) + ' of ' + rows.length + ' resources'
      : 'No resources found';

    var html = '<button type="button" data-p="' + (state.page - 1) + '" aria-label="Previous page"' + (state.page === 1 ? ' disabled' : '') + '>' + PREV + '</button>';
    pageList(state.page, total).forEach(function (p) {
      html += p === '…' ? '<span class="dots" aria-hidden="true">\u2022\u2022\u2022</span>'
        : '<button type="button" data-p="' + p + '"' + (p === state.page ? ' class="cur" aria-current="page"' : '') + ' aria-label="Page ' + p + '">' + p + '</button>';
    });
    html += '<button type="button" data-p="' + (state.page + 1) + '" aria-label="Next page"' + (state.page === total ? ' disabled' : '') + '>' + NEXT + '</button>';
    html += '<select id="rs-per" aria-label="Rows per page">' +
      [10, 20, 50].map(function (n) { return '<option value="' + n + '"' + (n === state.per ? ' selected' : '') + '>' + n + '/Page</option>'; }).join('') + '</select>';
    pager.innerHTML = html;

    var active = !!state.q.trim() || Object.keys(state.f).some(function (k) { return state.f[k]; });
    resetBtn.disabled = !active;
    selects.forEach(function (s) { s.parentNode.classList.toggle('on', !!s.value); });
  }
  search.addEventListener('input', function () { state.q = search.value; state.page = 1; render(); });
  selects.forEach(function (sel) {
    sel.addEventListener('change', function () { state.f[sel.getAttribute('data-key')] = sel.value; state.page = 1; render(); });
  });
  resetBtn.addEventListener('click', function () {
    state.q = ''; state.page = 1; search.value = '';
    Object.keys(state.f).forEach(function (k) { state.f[k] = ''; });
    selects.forEach(function (s) { s.value = ''; });
    render();
  });
  pager.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-p]');
    if (!b || b.disabled) return;
    state.page = +b.getAttribute('data-p');
    render();
    document.querySelector('.rs-tools').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  pager.addEventListener('change', function (e) {
    if (e.target.id === 'rs-per') { state.per = +e.target.value; state.page = 1; render(); }
  });
  var tip = document.getElementById('rs-tip');
  var tipFor = null;
  function showTip(el) {
    if (!tip || window.innerWidth <= 900) return;
    tipFor = el;
    tip.textContent = el.getAttribute('data-full');
    tip.hidden = false;
    tip.style.visibility = 'hidden';
    var r = el.getBoundingClientRect();
    var w = tip.offsetWidth, h = tip.offsetHeight, m = 12, gap = 14;
    var cx = r.left + Math.min(r.width, 160) / 2;
    var left = Math.min(Math.max(m, cx - w + 56), window.innerWidth - w - m);
    var below = window.innerHeight - r.bottom >= h + gap + m;
    var top = below ? r.bottom + gap : r.top - gap - h;
    tip.className = 'rs-tip ' + (below ? 'down' : 'up');
    tip.style.left = left + 'px';
    tip.style.top = Math.max(m, top) + 'px';
    tip.style.setProperty('--ax', Math.min(Math.max(20, cx - left), w - 20) + 'px');
    tip.style.visibility = 'visible';
  }
  function hideTip() { if (tip) { tip.hidden = true; tipFor = null; } }
  body.addEventListener('mouseover', function (e) { var b = e.target.closest('.rs-brief'); if (b) showTip(b); });
  body.addEventListener('mouseout', function (e) { if (e.target.closest('.rs-brief')) hideTip(); });
  body.addEventListener('focusin', function (e) { var b = e.target.closest('.rs-brief'); if (b) showTip(b); });
  body.addEventListener('focusout', hideTip);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTip(); });
  window.addEventListener('scroll', hideTip, { passive: true });
  window.addEventListener('resize', hideTip);

  fillSelects();
  render();
})();