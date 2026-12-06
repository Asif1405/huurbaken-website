(function () {
  'use strict';

  // Remember language choice
  document.querySelectorAll('a[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('hb-lang', a.dataset.lang); } catch (e) {}
    });
  });
  try { localStorage.setItem('hb-lang', document.documentElement.lang); } catch (e) {}

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Lead form
  var form = document.getElementById('lead-form');
  if (!form) return;
  var success = document.getElementById('lead-success');
  var status = form.querySelector('.form-status');
  var submitBtn = form.querySelector('button[type=submit]');
  var D = form.dataset;

  function setErr(input, msg) {
    var field = input.closest('.field');
    field.classList.toggle('invalid', !!msg);
    var e = field.querySelector('.err');
    if (e) e.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function check(input) {
    var v = (input.type === 'checkbox') ? input.checked : input.value.trim();
    if (input.required && !v) return input.type === 'checkbox' ? D.errConsent : input.dataset.required;
    if (input.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return D.errEmail;
    if (input.type === 'tel' && v && !/^[+()\d\s\-.]{8,20}$/.test(v)) return D.errPhone;
    if (input.name === 'postcode' && v && !/^[1-9][0-9]{3}\s?[A-Za-z]{2}$/.test(v)) return D.errPostcode;
    return '';
  }

  var fields = form.querySelectorAll('input:not([type=hidden]):not([name=bot-field]), select, textarea');
  fields.forEach(function (f) {
    f.addEventListener('blur', function () { setErr(f, check(f)); });
    f.addEventListener('input', function () { if (f.closest('.field').classList.contains('invalid')) setErr(f, check(f)); });
    f.addEventListener('change', function () { if (f.closest('.field').classList.contains('invalid')) setErr(f, check(f)); });
  });

  function encode(fd) {
    return Array.from(fd.entries()).map(function (p) { return encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1]); }).join('&');
  }

  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    fields.forEach(function (f) {
      var msg = check(f);
      setErr(f, msg);
      if (msg && !firstBad) firstBad = f;
    });
    if (firstBad) { firstBad.focus(); return; }

    status.textContent = ''; status.className = 'form-status';
    submitBtn.disabled = true; submitBtn.textContent = D.msgSending;
    var fd = new FormData(form);

    var send = isLocal
      ? new Promise(function (res) { console.info('[dev] lead captured locally:', Object.fromEntries(fd)); setTimeout(res, 500); })
      : fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: encode(fd) })
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });

    send.then(function () {
      form.hidden = true; success.hidden = false; success.focus();
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function () {
      status.textContent = D.msgError; status.className = 'form-status bad';
      submitBtn.disabled = false; submitBtn.textContent = D.msgSubmit;
    });
  });
})();
