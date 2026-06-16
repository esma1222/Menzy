/* =========================================================================
   MENZY — shared site behaviour
   ========================================================================= */
(function () {
  'use strict';

  /* ---- Supabase (public config — safe to expose in the browser) ---- */
  var SUPABASE_URL = 'https://bmfferghdcufpjdutbyh.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_FLJDTuteThZ4khgfUedzAQ_xcdzJbI6';

  /* ---- Sticky header state ---- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 24) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      document.body.classList.toggle('menu-open');
    });
    document.querySelectorAll('.mobile-nav a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
    });
  }

  /* ---- Scroll reveal ---- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    /* Safety net: never leave content permanently hidden */
    setTimeout(function () {
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight + 200) el.classList.add('in');
      });
    }, 2600);
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Animated counters ---- */
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    var dec = (el.dataset.dec ? parseInt(el.dataset.dec, 10) : 0);
    var dur = 1600, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = dec ? val.toFixed(dec) : Math.round(val).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = dec ? target.toFixed(dec) : target.toLocaleString();
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---- Draw-on schematic strokes when hero visible ---- */
  var drawEls = document.querySelectorAll('[data-draw]');
  drawEls.forEach(function (path) {
    try {
      var len = path.getTotalLength();
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
      requestAnimationFrame(function () {
        path.style.transition = 'stroke-dashoffset 2s var(--ease-out)';
        path.style.transitionDelay = (path.dataset.draw || 0) + 'ms';
        path.style.strokeDashoffset = '0';
      });
    } catch (e) {}
  });

  /* ---- Subtle parallax on [data-parallax] ---- */
  var pxEls = document.querySelectorAll('[data-parallax]');
  if (pxEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      pxEls.forEach(function (el) {
        var s = parseFloat(el.dataset.parallax) || 0.12;
        el.style.transform = 'translate3d(0,' + (y * s) + 'px,0)';
      });
    }, { passive: true });
  }

  /* ---- Contact / quote-request form → Supabase ---- */
  var form = document.querySelector('[data-demo-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var btn = form.querySelector('button[type="submit"]');
      var ok = form.querySelector('.form-success');
      var err = form.querySelector('.form-error');

      if (ok) ok.hidden = true;
      if (err) err.hidden = true;

      // Collect the form fields. Empty optional fields are sent as null so the
      // database stores a clean NULL rather than an empty string.
      var data = {
        name: (form.name && form.name.value || '').trim(),
        company: (form.company && form.company.value || '').trim() || null,
        email: (form.email && form.email.value || '').trim(),
        phone: (form.phone && form.phone.value || '').trim() || null,
        service: (form.service && form.service.value || '').trim() || null,
        sector: (form.sector && form.sector.value || '').trim() || null,
        message: (form.message && form.message.value || '').trim(),
        user_agent: navigator.userAgent,
        source_page: location.pathname.split('/').pop() || 'contact.html'
      };

      function showError(msg) {
        if (err) { err.textContent = msg; err.hidden = false; }
      }

      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Transmitting…'; }

      fetch(SUPABASE_URL + '/rest/v1/contact_submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) {
          return res.text().then(function (t) { throw new Error(t || ('HTTP ' + res.status)); });
        }
        if (ok) ok.hidden = false;
        form.querySelectorAll('input,textarea,select').forEach(function (f) { f.value = ''; });
      }).catch(function (e2) {
        showError('Sorry — we could not send your request. Please email info@menzyautomation.com or try again.');
        if (window.console) console.error('Contact form submission failed:', e2);
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'Send request'; }
      });
    });
  }

  /* ---- Year ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- FAQ / accordion ---- */
  document.querySelectorAll('[data-accordion] > .acc-item > .acc-head').forEach(function (head) {
    head.addEventListener('click', function () {
      var item = head.parentElement;
      var open = item.classList.contains('open');
      item.parentElement.querySelectorAll('.acc-item').forEach(function (i) { i.classList.remove('open'); });
      if (!open) item.classList.add('open');
    });
  });
})();
