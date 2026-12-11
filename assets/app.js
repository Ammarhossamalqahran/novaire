/* NOVAIRE — interaction layer: nav state, scroll reveal, parallax, counters, menu, form */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('mobileMenu');
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ── nav: solid after the hero, active section tracking ── */
  var sections = ['home', 'about', 'projects', 'why', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));

  function setActive(id) {
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-nav') === id);
    });
  }

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-solid', y > window.innerHeight * 0.55);

    var mid = y + window.innerHeight * 0.35;
    var current = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= mid) current = s; });
    if (current) setActive(current.id);

    parallax(y);
  }

  /* ── parallax on the hero and showcase images ─────────── */
  var layers = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  function parallax(y) {
    if (reduce) return;
    layers.forEach(function (layer) {
      var box = layer.parentElement.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) return;
      var depth = parseFloat(layer.getAttribute('data-parallax')) || 0.12;
      var offset = (box.top + box.height / 2 - window.innerHeight / 2) * depth;
      layer.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
  }

  var ticking = false;
  function requestScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { onScroll(); ticking = false; });
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  onScroll();

  /* ── reveal on scroll ─────────────────────────────────── */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
        var i = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(i * 90, 360) + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── stat counters ────────────────────────────────────── */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = target + suffix; return; }
    var start = null, dur = 1400;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ── mobile menu ──────────────────────────────────────── */
  function closeMenu() {
    document.body.classList.remove('menu-open');
    if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); }
    if (menu) menu.setAttribute('aria-hidden', 'true');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = !document.body.classList.contains('menu-open');
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ── contact form: inline validation + confirmation (no backend) ── */
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#name');
      var email = form.querySelector('#email');
      var ok = true;

      [name, email].forEach(function (input) {
        var field = input.closest('.field');
        var valid = input === email
          ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())
          : input.value.trim().length > 1;
        field.classList.toggle('is-error', !valid);
        if (!valid) ok = false;
      });

      if (!ok) {
        note.textContent = 'Please add your name and a valid email.';
        note.classList.add('is-on', 'is-err');
        return;
      }
      note.classList.remove('is-err');
      note.textContent = 'Thank you — your message is ready. This demo form has no server connected yet.';
      note.classList.add('is-on');
      form.reset();
      form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('is-error'); });
    });

    form.querySelectorAll('input, textarea').forEach(function (input) {
      input.addEventListener('input', function () {
        var field = input.closest('.field');
        if (field) field.classList.remove('is-error');
      });
    });

    var message = form.querySelector('#message');
    if (message) {
      message.addEventListener('input', function () {
        message.style.height = 'auto';
        message.style.height = Math.min(message.scrollHeight, 160) + 'px';
      });
    }
  }

  /* ── hero background video: fade in when it actually plays, fall back to the still ── */
  var heroVideo = document.getElementById('heroVideo');
  var heroToggle = document.getElementById('heroVideoToggle');
  if (heroVideo) {
    var heroMedia = heroVideo.parentElement;
    var heroRevealed = false;
    var heroGesturesOn = false;
    var dropVideo = function () {
      if (heroMedia) heroMedia.classList.remove('has-video');
      if (heroToggle && heroToggle.parentNode) heroToggle.parentNode.removeChild(heroToggle);
      heroToggle = null;
      if (heroVideo.parentNode) heroVideo.parentNode.removeChild(heroVideo);
    };
    if (reduce) {
      dropVideo();
    } else {
      /* Phones refuse to autoplay a video the page keeps invisible, and they
         refuse outright in Low Power Mode or inside some in-app browsers, so:
         show the poster frame first, then ask for playback, then fall back to
         the first touch/scroll and to a visible play/pause control. */
      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      heroVideo.volume = 0;

      var setToggle = function (playing) {
        if (!heroToggle) return;
        if (playing) { heroToggle.classList.add('is-playing'); }
        else { heroToggle.classList.remove('is-playing'); }
        heroToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
        heroToggle.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
        var text = heroToggle.querySelector('.hero__toggle-text');
        if (text) text.textContent = playing ? 'Pause' : 'Play film';
      };

      var showPoster = function () {
        if (!heroVideo.parentNode) return;
        heroVideo.classList.add('is-visible');
        if (heroMedia) heroMedia.classList.add('has-video');
        if (heroToggle) heroToggle.hidden = false;
      };

      var stopGestures = function () {
        if (!heroGesturesOn) return;
        heroGesturesOn = false;
        ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'wheel', 'scroll'].forEach(function (type) {
          document.removeEventListener(type, onGesture, true);
        });
      };

      var revealVideo = function () {
        if (!heroVideo.parentNode) return;
        showPoster();
        heroVideo.classList.add('is-playing');
        setToggle(!heroVideo.paused);
        if (heroRevealed) return;
        heroRevealed = true;
        stopGestures();
      };

      var tryPlay = function () {
        var attempt;
        try { attempt = heroVideo.play(); } catch (err) { attempt = null; }
        if (attempt && typeof attempt.catch === 'function') {
          attempt.catch(function () {
            /* autoplay refused: the poster frame stays, the control starts it */
            if (heroToggle) heroToggle.classList.add('is-nudge');
            setToggle(false);
          });
        }
      };

      var onGesture = function (ev) {
        if (heroToggle && ev && ev.target && heroToggle.contains(ev.target)) return;
        if (!heroVideo.parentNode) { stopGestures(); return; }
        if (!heroVideo.paused) { stopGestures(); return; }
        tryPlay();
      };

      var startGestures = function () {
        if (heroGesturesOn) return;
        heroGesturesOn = true;
        ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'wheel', 'scroll'].forEach(function (type) {
          document.addEventListener(type, onGesture, { passive: true, capture: true });
        });
      };

      heroVideo.addEventListener('playing', revealVideo);
      heroVideo.addEventListener('play', function () { setToggle(true); });
      heroVideo.addEventListener('pause', function () { setToggle(false); });
      heroVideo.addEventListener('loadedmetadata', showPoster);
      heroVideo.addEventListener('loadeddata', function () {
        showPoster();
        if (!heroVideo.paused && heroVideo.currentTime > 0.05) revealVideo();
      });
      heroVideo.addEventListener('error', dropVideo);

      if (heroToggle) {
        heroToggle.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          heroToggle.classList.remove('is-nudge');
          if (heroVideo.paused) { tryPlay(); }
          else { heroVideo.pause(); }
        });
      }

      /* the poster is a frame of the clip, so a still hero still matches */
      var posterProbe = new Image();
      posterProbe.onload = showPoster;
      posterProbe.onerror = showPoster;
      posterProbe.src = heroVideo.getAttribute('poster') || '';
      setTimeout(showPoster, 400);

      startGestures();
      tryPlay();

      /* some browsers autoplay without ever firing 'playing': poll the clock */
      var heroTries = 0;
      var heroPoll = setInterval(function () {
        heroTries += 1;
        if (heroRevealed || heroTries > 40 || !heroVideo.parentNode) { clearInterval(heroPoll); return; }
        if (!heroVideo.paused && heroVideo.currentTime > 0.05) { revealVideo(); clearInterval(heroPoll); }
      }, 150);
    }
  }

  /* ── anchor scrolling that accounts for the fixed header ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var offset = id === 'home' ? 0 : (nav ? nav.offsetHeight - 1 : 0);
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    });
  });
})();
