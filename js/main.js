/* CueDeck website: small, dependency-free interactions. */
(function () {
  'use strict';

  // --- Site settings: change these in one place -----------------------------
  var SITE = {
    downloadUrl: 'https://github.com/ruelbadua/cuedeck-releases/releases/latest',
    releasesUrl: 'https://github.com/ruelbadua/cuedeck-releases/releases',
    // The newest release is looked up here, and the Download button points straight at its .exe installer.
    releasesApi: 'https://api.github.com/repos/ruelbadua/cuedeck-releases/releases/latest',
    // Optional: a download link that never changes, used when GitHub's API can't be asked (it allows 60
    // look-ups an hour per visitor). Works once the installer has the same file name in every release, e.g.
    // 'https://github.com/ruelbadua/cuedeck-releases/releases/latest/download/CueDeck-Setup.exe'
    stableExe: 'https://github.com/ruelbadua/cuedeck-releases/releases/latest/download/CueDeck-Setup.exe',
    // Orders and support address, assembled at run time to keep simple scrapers away.
    emailUser: 'itpro.bhadz',
    emailDomain: 'gmail.com'
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Download links: find the newest Windows installer (.exe) on GitHub and download it directly.
  // Reads the release list and takes the highest version number that has an .exe attached
  // (pre-releases count, drafts don't). The releases page is only opened if no installer can be found.
  var dlLinks = document.querySelectorAll('[data-download]');
  var getJson = function (url) {
    return fetch(url, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  };
  var versionParts = function (tag) {
    return String(tag || '').replace(/^[^0-9]*/, '').split(/[.\-+]/).map(function (n) { return parseInt(n, 10) || 0; });
  };
  var newer = function (a, b) { // true when tag a is a higher version than tag b
    var x = versionParts(a), y = versionParts(b);
    for (var i = 0; i < Math.max(x.length, y.length); i++) {
      if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    }
    return false;
  };
  var asResult = function (rel) {
    // Only files whose upload finished: a broken upload stays listed by GitHub (state "starter") but cannot be downloaded.
    var exes = rel && !rel.draft ? (rel.assets || []).filter(function (x) {
      return /\.exe$/i.test(x.name) && (!x.state || x.state === 'uploaded') && x.size > 0;
    }) : [];
    exes.sort(function (a, b) { return String(b.updated_at || '').localeCompare(String(a.updated_at || '')); });
    var exe = exes[0];
    return exe ? { url: exe.browser_download_url, name: exe.name, size: exe.size, tag: rel.tag_name || '' } : null;
  };
  var findInstaller = function () {
    return getJson(SITE.releasesApi.replace(/\/latest$/, '') + '?per_page=30')
      .then(function (list) {
        var best = null;
        list.forEach(function (rel) { var f = asResult(rel); if (f && (!best || newer(f.tag, best.tag))) best = f; });
        return best;
      })
      .then(function (found) {
        // Remember the last installer found, to fall back on when GitHub's API is unavailable.
        if (found) { try { localStorage.setItem('cuedeck-last-installer', JSON.stringify(found)); } catch (e) {} }
        return found;
      })
      .catch(function () {
        // GitHub's API is unavailable (e.g. its 60-an-hour limit). The fixed link always serves the newest
        // release, so prefer it; the last installer this browser found may be an older version.
        if (SITE.stableExe) return { url: SITE.stableExe, name: SITE.stableExe.split('/').pop(), size: 0, tag: '' };
        try {
          var last = JSON.parse(localStorage.getItem('cuedeck-last-installer') || 'null');
          if (last && last.url) return last;
        } catch (e) {}
        return null;
      });
  };
  var applyInstaller = function (found) {
    if (!found) return;
    dlLinks.forEach(function (a) {
      a.href = found.url;
      a.removeAttribute('target');
      a.setAttribute('download', found.name);
    });
    var ver = found.tag.replace(/^v/i, '');
    var mb = found.size ? (found.size / 1048576).toFixed(0) + ' MB · ' : '';
    document.querySelectorAll('[data-dl-info]').forEach(function (el) {
      el.textContent = (ver ? 'Version ' + ver : 'Latest version') + ' · ' + mb + 'Windows installer (.exe)';
    });
  };
  if (dlLinks.length) {
    var installer = window.fetch ? findInstaller() : Promise.resolve(null);
    var ready = null;
    installer.then(function (found) { ready = found; applyInstaller(found); });
    dlLinks.forEach(function (a) {
      a.href = SITE.downloadUrl;
      a.addEventListener('click', function (e) {
        if (ready) return; // The link already points at the .exe.
        e.preventDefault();
        if (a.classList.contains('is-busy')) return;
        a.classList.add('is-busy');
        a.setAttribute('aria-busy', 'true');
        // Wait for the lookup (up to 8 seconds), then start the download, or open the releases page.
        var timeout = new Promise(function (res) { setTimeout(function () { res(null); }, 8000); });
        Promise.race([installer, timeout]).then(function (found) {
          a.classList.remove('is-busy');
          a.removeAttribute('aria-busy');
          if (found) { applyInstaller(found); window.location.href = found.url; }
          else window.open(SITE.releasesUrl, '_blank', 'noopener');
        });
      });
    });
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

  // --- Light / dark theme -----------------------------------------------------
  // The <head> script already applied the saved choice (or the device setting) before the first paint.
  var root = document.documentElement;
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function syncThemeUi() {
    var light = root.getAttribute('data-theme') === 'light';
    if (themeMeta) themeMeta.setAttribute('content', light ? '#f5f8fc' : '#0f141c');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      var label = light ? 'Switch to dark theme' : 'Switch to light theme';
      b.setAttribute('aria-label', label); b.title = label;
      b.setAttribute('aria-pressed', light ? 'true' : 'false');
    });
  }
  function setTheme(t, save) {
    root.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('cuedeck-theme', t); } catch (e) {} }
    syncThemeUi();
  }
  syncThemeUi();
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      if (document.startViewTransition && !reduceMotion) {
        // Circular reveal growing from the button
        var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        var vt = document.startViewTransition(function () { setTheme(next, true); });
        vt.ready.then(function () {
          root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
            { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' });
        }).catch(function () {});
      } else {
        root.classList.add('theme-fading');
        setTheme(next, true);
        setTimeout(function () { root.classList.remove('theme-fading'); }, 500);
      }
    });
  });
  // Follow the device setting until the visitor picks a theme themselves.
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: light)');
    var follow = function (e) {
      var saved; try { saved = localStorage.getItem('cuedeck-theme'); } catch (err) {}
      if (!saved) setTheme(e.matches ? 'light' : 'dark', false);
    };
    if (mq.addEventListener) mq.addEventListener('change', follow); else if (mq.addListener) mq.addListener(follow);
  }

  // --- Navigation -----------------------------------------------------------
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 12); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    var toggle = nav.querySelector('.nav__toggle');
    if (toggle) {
      var setMenu = function (open) {
        nav.classList.toggle('is-open', open);
        document.documentElement.classList.toggle('menu-open', open); // keep the page still behind the menu
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
      nav.querySelectorAll('.nav__links a').forEach(function (a) {
        a.addEventListener('click', function () { setMenu(false); });
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false); });
      window.addEventListener('resize', function () { if (innerWidth > 900 && nav.classList.contains('is-open')) setMenu(false); });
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
      // A real screenshot may have replaced the demo: stop once its slides are gone.
      if (!app.contains(liveScreen)) return;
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
  // =========================================================================
  // Enhancements
  // =========================================================================
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // --- Toast -----------------------------------------------------------------
  var toastEl = document.querySelector('.toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  // --- Dialogs (support + lightbox) -------------------------------------------
  function openDialog(d) {
    if (!d) return;
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else { d.setAttribute('open', ''); }
    document.documentElement.style.overflow = 'hidden';
  }
  function closeDialog(d) {
    if (!d) return;
    if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
  }
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('close', function () { document.documentElement.style.overflow = ''; if (location.hash === '#support') history.replaceState(null, '', location.pathname + location.search); });
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-close]')) closeDialog(d); // backdrop click or close button
    });
  });
  var support = document.getElementById('support-dialog');
  document.querySelectorAll('[data-support]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openDialog(support); });
  });
  if (location.hash === '#support') openDialog(support);
  document.querySelectorAll('[data-email-text]').forEach(function (el) { el.textContent = email; });
  document.querySelectorAll('[data-copy-email]').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = function () { toast('E-mail address copied'); };
      if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () { prompt('Copy the e-mail address:', email); });
      else prompt('Copy the e-mail address:', email);
    });
  });
  document.querySelectorAll('[data-share]').forEach(function (b) {
    b.addEventListener('click', function () {
      var data = { title: 'CueDeck', text: 'CueDeck: free, offline worship presentation software for churches.', url: location.origin && location.origin !== 'null' ? location.origin + '/' : 'https://cuedeck.badua.uk/' };
      if (navigator.share) navigator.share(data).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(data.url).then(function () { toast('Link copied. Thank you for sharing!'); });
    });
  });

  // --- Screenshots listed in assets/screenshots/screenshots.js replace the illustrations
  var lightbox = document.getElementById('lightbox');
  var shots = window.CUEDECK_SHOTS || {};
  function loadShot(file, ok) {
    var img = new Image();
    img.onload = function () { ok(img); };
    img.src = 'assets/screenshots/' + file;
  }
  document.querySelectorAll('[data-shot]').forEach(function (el) {
    var file = shots[el.dataset.shot];
    if (!file) return;
    loadShot(file, function (img) {
      var title = el.dataset.shotTitle || 'CueDeck';
      img.alt = title; img.decoding = 'async';
      el.innerHTML = '';
      el.appendChild(img);
      var z = document.createElement('span'); z.className = 'shot-zoom';
      z.innerHTML = '<svg><use href="#i-maximize"/></svg>Enlarge';
      el.appendChild(z);
      el.classList.add('is-shot'); el.removeAttribute('role'); el.removeAttribute('aria-label');
      el.hidden = false;
      img.addEventListener('click', function () {
        if (!lightbox) return;
        lightbox.querySelector('img').src = img.src;
        lightbox.querySelector('img').alt = title;
        lightbox.querySelector('.lightbox__cap').textContent = title;
        openDialog(lightbox);
      });
    });
  });

  // --- Amber cursor -------------------------------------------------------------
  if (finePointer && !reduceMotion) {
    var dot = document.createElement('div'), ring = document.createElement('div');
    dot.className = 'cursor-dot is-hidden'; ring.className = 'cursor-ring is-hidden';
    document.body.appendChild(ring); document.body.appendChild(dot);
    document.documentElement.classList.add('has-cursor');
    var mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      dot.classList.remove('is-hidden'); ring.classList.remove('is-hidden');
      var hot = e.target.closest && e.target.closest('a, button, summary, [role="tab"], .is-shot img, label');
      ring.classList.toggle('is-hover', !!hot);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { dot.classList.add('is-hidden'); ring.classList.add('is-hidden'); });
    window.addEventListener('pointerdown', function (e) {
      ring.classList.add('is-down');
      var b = document.createElement('div'); b.className = 'cursor-burst';
      b.style.setProperty('--p', 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)');
      document.body.appendChild(b); setTimeout(function () { b.remove(); }, 650);
    });
    window.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      requestAnimationFrame(loop);
    })();
    // Dialogs sit in the top layer, above the cursor: move the cursor into an open dialog.
    document.querySelectorAll('dialog').forEach(function (d) {
      d.addEventListener('close', function () { document.body.appendChild(ring); document.body.appendChild(dot); });
    });
    var origOpen = openDialog;
    openDialog = function (d) { origOpen(d); if (d) { d.appendChild(ring); d.appendChild(dot); } };
  }

  // --- Magnetic buttons ------------------------------------------------------------
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.btn--primary, .btn--orange, .btn--ghost').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px');
        b.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.removeProperty('--tx'); b.style.removeProperty('--ty'); });
    });

    // Gentle 3D tilt on product visuals
    document.querySelectorAll('[data-tilt], .row__visual').forEach(function (wrap) {
      var target = wrap.querySelector('.mock, .stage, .stream'); if (!target) return;
      wrap.addEventListener('pointermove', function (e) {
        var r = wrap.getBoundingClientRect();
        target.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + 'deg');
        target.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -6).toFixed(2) + 'deg');
      });
      wrap.addEventListener('pointerleave', function () { target.style.removeProperty('--rx'); target.style.removeProperty('--ry'); });
    });
  }

  // --- Scroll progress, back to top, active section in the nav ------------------------
  var bar = document.querySelector('.progress'), toTop = document.querySelector('.to-top');
  var ticking = false;
  function onScrollFx() {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    if (toTop) toTop.classList.toggle('is-on', scrollY > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScrollFx); } }, { passive: true });
  onScrollFx();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  var navLinks = document.querySelectorAll('.nav__links a[href^="index.html#"]');
  if (navLinks.length && /(^|\/)(index\.html)?$/.test(location.pathname) && 'IntersectionObserver' in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').split('#')[1]] = a; });
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = byId[e.target.id]; if (!a) return;
        if (e.isIntersecting) { navLinks.forEach(function (x) { x.classList.remove('is-active'); }); a.classList.add('is-active'); }
        else a.classList.remove('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) navObs.observe(el); });
  }

  // --- Count-up numbers ----------------------------------------------------------------
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cObs.unobserve(e.target);
        var el = e.target, end = parseInt(el.dataset.count, 10), suf = el.dataset.suffix || '', t0 = null;
        (function step(t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / 1400), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
          el.textContent = v + suf;
          if (k < 1) requestAnimationFrame(step);
        })(performance.now());
        el.textContent = '0' + suf;
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cObs.observe(c); });
  }
})();
