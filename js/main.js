/* CueDeck website: small, dependency-free interactions. */
(function () {
  'use strict';

  // --- Site settings: change these in one place -----------------------------
  var SITE = {
    downloadUrl: 'https://github.com/ruelbadua/cuedeck-releases/releases/latest',
    releasesUrl: 'https://github.com/ruelbadua/cuedeck-releases/releases',
    // The newest release is looked up here, and the Download button points straight at its .exe installer.
    releasesApi: 'https://api.github.com/repos/ruelbadua/cuedeck-releases/releases/latest',
    // Orders and support address, assembled at run time to keep simple scrapers away.
    emailUser: 'itpro.bhadz',
    emailDomain: 'gmail.com'
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Download links: start with the releases page, then swap in the newest installer file so the click downloads it directly.
  var dlLinks = document.querySelectorAll('[data-download]');
  dlLinks.forEach(function (a) { a.href = SITE.downloadUrl; a.target = '_blank'; a.rel = 'noopener'; });
  if (dlLinks.length && window.fetch) {
    fetch(SITE.releasesApi, { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rel) {
        var exe = (rel.assets || []).filter(function (x) { return /\.exe$/i.test(x.name); })[0];
        if (!exe) return;
        dlLinks.forEach(function (a) {
          a.href = exe.browser_download_url;
          a.removeAttribute('target');
          a.setAttribute('download', exe.name);
        });
        var mb = (exe.size / 1048576).toFixed(0) + ' MB';
        var ver = (rel.tag_name || '').replace(/^v/i, '');
        document.querySelectorAll('[data-dl-info]').forEach(function (el) {
          el.textContent = 'Version ' + ver + ' · ' + mb + ' · Windows installer (.exe)';
        });
      })
      .catch(function () { /* Keep the releases page link if GitHub cannot be reached. */ });
  }
  document.querySelectorAll('[data-releases]').forEach(function (a) { a.href = SITE.releasesUrl; a.target = '_blank'; a.rel = 'noopener'; });

  // E-mail links: data-mail="subject" and optional data-body
  var email = SITE.emailUser + '@' + SITE.emailDomain;
  document.querySelectorAll('[data-mail]').forEach(function (a) {
    var q = [];
    if (a.dataset.mail) q.push('subject=' + encodeURIComponent(a.dataset.mail));
    if (a.dataset.body) q.push('body=' + encodeURIComponent(a.dataset.body.replace(/\\n/g, '\n')));
    a.href = 'mailto:' + email + (q.length ? '?' + q.join('&') : '');
    if (a.hasAttribute('data-mail-show')) a.textContent = email;
  });

  // Year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // --- Navigation -----------------------------------------------------------
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 12); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    var toggle = nav.querySelector('.nav__toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      nav.querySelectorAll('.nav__links a').forEach(function (a) {
        a.addEventListener('click', function () { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); });
      });
    }
  }

  // --- Reveal on scroll -----------------------------------------------------
  var revealables = document.querySelectorAll('.reveal, .hero__stage');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  // --- Card spotlight follows the pointer -----------------------------------
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // --- Tabs (module showcase) -----------------------------------------------
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) { panel.classList.toggle('is-active', on); panel.hidden = !on; }
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); n.focus(); select(n); }
      });
    });
  });

  // --- Hero app: the service plays itself -----------------------------------
  var app = document.querySelector('[data-demo]');
  if (app && !reduceMotion) {
    var slides = Array.prototype.slice.call(app.querySelectorAll('.slide'));
    var liveScreen = app.querySelector('[data-live-screen]');
    var liveText = app.querySelector('[data-live-text]');
    var prevScreen = app.querySelector('[data-preview-screen]');
    var prevText = app.querySelector('[data-preview-text]');
    var idx = 1;
    function bgOf(el) { return Array.prototype.filter.call(el.querySelector('.slide__img').classList, function (c) { return /^bg-/.test(c); }); }
    function setScreen(screen, textEl, slide) {
      var classes = bgOf(slide);
      screen.className = screen.className.replace(/\bbg-\S+/g, '').trim();
      classes.forEach(function (c) { screen.classList.add(c); });
      textEl.classList.add('is-swap');
      setTimeout(function () { textEl.innerHTML = slide.querySelector('.slide__img').innerHTML; textEl.classList.remove('is-swap'); }, 220);
    }
    setInterval(function () {
      slides.forEach(function (s) { s.classList.remove('is-live', 'is-preview'); });
      var live = slides[idx % slides.length];
      var next = slides[(idx + 1) % slides.length];
      live.classList.add('is-live');
      next.classList.add('is-preview');
      setScreen(liveScreen, liveText, live);
      setScreen(prevScreen, prevText, next);
      idx++;
    }, 3200);
  }

  // Service clock in the hero and stage display
  document.querySelectorAll('[data-countdown]').forEach(function (el) {
    var secs = parseInt(el.dataset.countdown, 10) || 300;
    function render() {
      var m = Math.floor(secs / 60), s = secs % 60;
      el.textContent = m + ':' + (s < 10 ? '0' : '') + s;
      el.classList.toggle('is-warn', secs < 60);
    }
    render();
    if (!reduceMotion) setInterval(function () { secs = secs > 0 ? secs - 1 : parseInt(el.dataset.countdown, 10); render(); }, 1000);
  });

  // --- Features page: highlight the section in view -------------------------
  var invLinks = document.querySelectorAll('.inv__nav a');
  if (invLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    invLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          invLinks.forEach(function (a) { a.classList.remove('is-active'); });
          var a = map[e.target.id]; if (a) a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('.inv__group').forEach(function (g) { so.observe(g); });
  }
})();
