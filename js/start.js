
(function () {
  var PHONE = '+18304062361', EMAIL = 'zbailbonds@gmail.com';
  var wiz = document.getElementById('wiz');
  if (!wiz) return;
  wiz.hidden = false;
  var step = 1, TOTAL = 4, sel = {};
  var panes = [].slice.call(document.querySelectorAll('.wiz-pane'));
  var $ = function (id) { return document.getElementById(id); };

  // ---- Jail clock (Central Time) ----
  function clock() {
    var el = $('jailclock'), now = new Date();
    var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(now);
    var h = +p.find(function (x) { return x.type === 'hour'; }).value % 24;
    var m = +p.find(function (x) { return x.type === 'minute'; }).value;
    var mins = h * 60 + m, cutoff = 18 * 60 + 30, left = cutoff - mins;
    if (left > 0) {
      var t = left >= 60 ? Math.floor(left / 60) + ' hr ' + (left % 60) + ' min' : left + ' min';
      el.className = 'jailclock';
      el.innerHTML = '<span class="dot"></span><span>Guadalupe County Jail accepts bonds until <strong>6:30 PM</strong> &mdash; about <strong>' + t + '</strong> left today. Release usually takes 2&ndash;3 hours after the bond is posted.</span>';
    } else {
      el.className = 'jailclock late';
      el.innerHTML = '<span class="dot"></span><span>The jail stops accepting bonds at 6:30 PM, so we’ll get everything ready tonight and <strong>post first thing</strong>. We’re available 24/7 &mdash; start now.</span>';
    }
  }
  clock(); setInterval(clock, 60000);

  // ---- choices ----
  ['c_custody', 'c_cosigners', 'c_income'].forEach(function (id) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      [].forEach.call($(id).children, function (x) { x.classList.remove('on'); });
      b.classList.add('on'); sel[id] = b.getAttribute('data-v');
    });
  });

  function show(n) {
    step = n;
    panes.forEach(function (p) { p.hidden = +p.getAttribute('data-step') !== n; });
    $('wizbar').style.width = (n / TOTAL * 100) + '%';
    $('wizsteps').textContent = 'Step ' + n + ' of ' + TOTAL + ' · ' + ['Who', 'Situation', 'You', 'Your bond ticket'][n - 1];
    $('wback').style.visibility = n === 1 ? 'hidden' : 'visible';
    $('wnext').style.display = n === TOTAL ? 'none' : '';
    $('wnext').textContent = n === 3 ? 'Build my ticket →' : 'Continue →';
    if (n === TOTAL) build();
    wiz.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function val(id) { return ($(id).value || '').trim(); }
  function digits(s) { return s.replace(/\D/g, ''); }

  function validate() {
    var e = '';
    if (step === 1 && val('d_name').length < 3) e = 'Please enter the defendant’s name.';
    if (step === 2 && !sel.c_custody) e = 'Please tell us if they are in custody.';
    if (step === 3) {
      if (val('c_name').length < 2) e = 'Please enter your name.';
      else if (digits(val('c_phone')).length < 10) e = 'Please enter a 10-digit phone number.';
    }
    var el = $('err' + step); if (el) el.textContent = e;
    return !e;
  }

  $('wnext').addEventListener('click', function () { if (validate()) show(step + 1); });
  $('wback').addEventListener('click', function () { if (step > 1) show(step - 1); });
  $('wizform').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); if (step < TOTAL && validate()) show(step + 1); }
  });

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function build() {
    var id = 'ZB-' + Date.now().toString(36).toUpperCase().slice(-5);
    var amt = val('d_amount');
    var rows = [
      ['Defendant', val('d_name')],
      ['Location', val('d_jail') || 'Not sure yet'],
      ['Bond amount', amt ? (amt.indexOf('$') === 0 ? amt : '$' + amt) : 'Unknown / TBD'],
      ['Custody', sel.c_custody || ''],
      ['Co-signers', sel.c_cosigners || 'Not sure yet'],
      ['Income', sel.c_income || 'Not sure'],
      ['Contact', val('c_name') + (val('c_rel') ? ' (' + val('c_rel') + ')' : '') + ' · ' + val('c_phone')]
    ];
    if (val('c_note')) rows.push(['Notes', val('c_note')]);
    $('ticket').innerHTML = '<div class="t-head"><b>Bond request</b><span class="t-id">#' + id + '</span></div><dl>' +
      rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';

    var plain = 'BOND REQUEST #' + id + '\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
    $('a_sms').href = 'sms:' + PHONE + '?&body=' + encodeURIComponent('Hi Z Bail Bonds, I’d like to start a bond.\n\n' + plain);
    $('a_mail').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Bond request #' + id + ' – ' + val('d_name')) + '&body=' + encodeURIComponent(plain);

    var list = [
      ['Defendant’s full legal name and date of birth', 'Helps us find them in the jail system fast'],
      ['Your valid photo ID', 'Driver’s license or state ID for the co-signer'],
      ['Proof of income or employer info', 'Recent pay stub or employer name and phone'],
      ['Two references', 'Names and phone numbers of people who know you and the defendant'],
      ['A way to pay the bond fee', 'Card or other method — we’ll go over options when you call']
    ];
    if (/Me \+ 1/.test(sel.c_cosigners || '')) list.push(['Second co-signer’s ID and contact info', 'They can sign electronically from their phone']);
    if (/warrant/i.test(sel.c_custody || '')) list.unshift(['Warrant or case number, if you have it', 'We can check status and arrange a safe surrender']);
    $('checklist').innerHTML = list.map(function (l) {
      return '<li tabindex="0" role="checkbox" aria-checked="false"><span class="box"></span><span>' + l[0] + '<small>' + l[1] + '</small></span></li>';
    }).join('');
  }

  $('checklist').addEventListener('click', toggle);
  $('checklist').addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(e); } });
  function toggle(e) {
    var li = e.target.closest('li'); if (!li) return;
    var d = li.classList.toggle('done');
    li.setAttribute('aria-checked', d); li.querySelector('.box').textContent = d ? '✓' : '';
  }

  show(1);
})();
