/* Aegis landing interactions: a cinematic scroll film, a living core,
   and calm, consent-first product moments. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ---------- theme ---------- */
  var THEME_KEY = 'aegis-theme';
  var themeBtn = document.getElementById('themeToggle');
  function applyTheme(mode) {
    root.setAttribute('data-theme', mode);
    if (themeBtn) themeBtn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    try { localStorage.setItem(THEME_KEY, mode); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved);
  } else {
    applyTheme(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- nav ---------- */
  var navWrap = document.getElementById('navWrap');
  var menuBtn = document.getElementById('menuBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  var film = document.getElementById('top');
  var cinema = document.getElementById('product');
  var finalShell = document.querySelector('.final-shell');

  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.hidden = !open;
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
  }
  if (mobileMenu) {
    mobileMenu.addEventListener('click', function (ev) {
      if (ev.target.closest('a')) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') setMenu(false);
  });

  function sectionTouchesNav(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.top <= 88 && r.bottom > 72;
  }

  function updateNav() {
    if (!navWrap) return;
    var y = window.scrollY;
    navWrap.classList.toggle('is-scrolled', y > 12);
    var overDark = sectionTouchesNav(film) || sectionTouchesNav(cinema) || sectionTouchesNav(finalShell);
    navWrap.classList.toggle('is-over-dark', overDark);
  }

  /* ---------- scroll reveals ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- living cores ---------- */
  var heroCore = null;
  var sceneCore = null;
  if (window.CoreField) {
    if (document.getElementById('heroCore')) {
      heroCore = new window.CoreField(document.getElementById('heroCore'), {
        count: 680,
        radius: 0.34,
        speed: 0.16,
        glowA: 'rgba(78, 100, 255, .34)',
        glowB: 'rgba(42, 190, 166, .18)'
      });
    }
    if (document.getElementById('sceneCore')) {
      sceneCore = new window.CoreField(document.getElementById('sceneCore'), {
        count: 430,
        radius: 0.31,
        speed: 0.24,
        glowA: 'rgba(78, 100, 255, .28)',
        glowB: 'rgba(42, 190, 166, .16)'
      });
    }
  }

  /* ---------- cinematic film hero ---------- */
  var filmPhases = Array.prototype.slice.call(document.querySelectorAll('.film-phase'));
  var filmSub = document.getElementById('filmSub');
  var filmSubCopy = [
    'Aegis turns phishing simulations into a consent-first learning loop — without capturing a real credential.',
    'Scoped campaigns, credential-free scenarios, and coaching at the exact moment of doubt.',
    'Readiness, reporting speed, and evidence your board can actually use.'
  ];
  var filmIndex = -1;

  function updateFilm() {
    if (!film) return;
    if (reduce) {
      if (heroCore) heroCore.setProgress(0);
      return;
    }
    var rect = film.getBoundingClientRect();
    var total = film.offsetHeight - window.innerHeight;
    var p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
    var idx = p < 0.34 ? 0 : p < 0.70 ? 1 : 2;
    if (idx !== filmIndex) {
      filmIndex = idx;
      filmPhases.forEach(function (phase, i) {
        phase.classList.toggle('is-active', i === idx);
      });
      if (filmSub) {
        filmSub.textContent = filmSubCopy[idx];
        if (!reduce && filmSub.animate) {
          filmSub.animate([
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'none' }
          ], { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)' });
        }
      }
    }
    film.style.setProperty('--film-p', p.toFixed(3));
    film.classList.toggle('is-done', p > 0.92);
    if (heroCore) heroCore.setProgress(p);
  }

  /* ---------- cinematic platform scenes ---------- */
  var cinemaStage = document.getElementById('cinemaStage');
  var sceneTabs = Array.prototype.slice.call(document.querySelectorAll('.scene-tab'));
  var sceneGroups = Array.prototype.slice.call(document.querySelectorAll('.scene-frag-group'));
  var sceneCount = document.getElementById('sceneCount');
  var sceneTitle = document.getElementById('sceneTitle');
  var sceneDesc = document.getElementById('sceneDesc');
  var sceneTrack = document.getElementById('sceneTrack');
  var sceneInfo = [
    { title: 'Scope', desc: 'Choose the group, set the guardrails, and keep every campaign inside a named, approved boundary.' },
    { title: 'Simulate', desc: 'Run credential-free scenarios that stop at the decision point. No password field, no proxy, no session capture.' },
    { title: 'Coach', desc: 'Meet the moment with a short, specific lesson and a one-tap report path. No public rankings.' },
    { title: 'Prove', desc: 'Export board-ready evidence, scoped to the campaign and tied to the policy that authorized it.' }
  ];
  var sceneIndex = 0;
  var compactQuery = window.matchMedia('(max-width: 1080px)');
  var cinemaCompact = compactQuery.matches || reduce;

  function paintSceneReadout(i) {
    if (sceneCount) sceneCount.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(sceneInfo.length).padStart(2, '0');
    if (sceneTitle) sceneTitle.textContent = sceneInfo[i].title;
    if (sceneDesc) sceneDesc.textContent = sceneInfo[i].desc;
    if (!reduce) {
      [sceneTitle, sceneDesc, sceneCount].forEach(function (el) {
        if (!el || !el.animate) return;
        el.animate([
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
      });
    }
  }

  function scrollToScene(i) {
    if (!cinema) return;
    var total = cinema.offsetHeight - window.innerHeight;
    var target = cinema.offsetTop + (i / (sceneInfo.length - 1)) * total;
    window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
  }

  function setScene(i, shouldScroll) {
    i = clamp(i, 0, sceneInfo.length - 1);
    var changed = i !== sceneIndex;
    sceneIndex = i;
    if (changed) paintSceneReadout(i);
    sceneTabs.forEach(function (tab, idx) {
      var on = idx === i;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    sceneGroups.forEach(function (group) {
      group.classList.toggle('is-active', Number(group.getAttribute('data-frags')) === i);
    });
    if (sceneTrack) sceneTrack.style.width = (i / (sceneInfo.length - 1) * 100) + '%';
    if (sceneCore) sceneCore.setProgress(i / (sceneInfo.length - 1));
    if (shouldScroll) scrollToScene(i);
  }

  function updateCinema() {
    if (!cinema) return;
    if (cinemaCompact) return;
    var rect = cinema.getBoundingClientRect();
    var total = cinema.offsetHeight - window.innerHeight;
    var p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
    var idx = Math.round(p * (sceneInfo.length - 1));
    if (idx !== sceneIndex) setScene(idx, false);
    if (sceneTrack) sceneTrack.style.width = (p * 100).toFixed(2) + '%';
    if (sceneCore) sceneCore.setProgress(p);
    cinema.classList.toggle('is-done', p > 0.94);
    cinema.style.setProperty('--cinema-p', p.toFixed(3));
  }

  sceneTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () {
      setScene(idx, !cinemaCompact);
    });
  });

  function syncCinemaMode() {
    cinemaCompact = compactQuery.matches || reduce;
    if (cinemaCompact) setScene(sceneIndex, false);
    else updateCinema();
  }
  if (compactQuery.addEventListener) compactQuery.addEventListener('change', syncCinemaMode);
  else if (compactQuery.addListener) compactQuery.addListener(syncCinemaMode);

  /* ---------- pointer tilt on the scene fragments ---------- */
  if (cinemaStage && finePointer && !reduce) {
    var tiltX = 0, tiltY = 0, targetX = 0, targetY = 0, tiltRaf = null;
    var frags = cinemaStage.querySelector('.scene-fragments');
    function tiltFrame() {
      tiltX += (targetX - tiltX) * 0.12;
      tiltY += (targetY - tiltY) * 0.12;
      if (frags) {
        frags.style.setProperty('--frag-rx', tiltY.toFixed(2) + 'deg');
        frags.style.setProperty('--frag-ry', tiltX.toFixed(2) + 'deg');
      }
      if (Math.abs(targetX - tiltX) > 0.04 || Math.abs(targetY - tiltY) > 0.04) {
        tiltRaf = requestAnimationFrame(tiltFrame);
      } else {
        tiltRaf = null;
      }
    }
    function kickTilt() { if (!tiltRaf) tiltRaf = requestAnimationFrame(tiltFrame); }
    cinemaStage.addEventListener('pointermove', function (ev) {
      var r = cinemaStage.getBoundingClientRect();
      var nx = (ev.clientX - r.left) / r.width - 0.5;
      var ny = (ev.clientY - r.top) / r.height - 0.5;
      targetX = nx * 6;
      targetY = ny * -4;
      cinemaStage.classList.add('is-tilting');
      kickTilt();
    });
    cinemaStage.addEventListener('pointerleave', function () {
      targetX = 0; targetY = 0;
      cinemaStage.classList.remove('is-tilting');
      kickTilt();
    });
  }

  /* ---------- one scroll timeline ---------- */
  var scrollRaf = null;
  function onScrollFrame() {
    scrollRaf = null;
    updateNav();
    updateFilm();
    updateCinema();
  }
  function queueScroll() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(onScrollFrame);
  }
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll);

  updateNav();
  updateFilm();
  setScene(0, false);
  syncCinemaMode();
  onScrollFrame();

  /* ---------- demo ---------- */
  var reportBtn = document.getElementById('reportBtn');
  var safeBtn = document.getElementById('safeBtn');
  var replayBtn = document.getElementById('replayBtn');
  var demoMail = document.getElementById('demoMail');
  var demoSuccess = document.getElementById('demoSuccess');
  function showSuccess(kind) {
    if (!demoMail || !demoSuccess) return;
    var title = demoSuccess.querySelector('h3');
    var copy = demoSuccess.querySelector('p:not(.panel-kicker)');
    var kicker = demoSuccess.querySelector('.panel-kicker');
    if (kind === 'unsure') {
      if (kicker) kicker.textContent = 'Asked instead of guessing';
      if (title) title.textContent = 'That was the right call.';
      if (copy) copy.textContent = 'You flagged the sender as suspicious. Aegis sends a short coaching note and routes the report to the security queue — no penalty, no leaderboard.';
    } else {
      if (kicker) kicker.textContent = 'Reported in 4.2s';
      if (title) title.textContent = 'Nice catch.';
      if (copy) copy.textContent = 'The sender used -benefits.co, not your company domain. That report just helped the next person too.';
    }
    demoMail.hidden = true;
    demoSuccess.hidden = false;
    demoSuccess.style.animation = 'none';
    void demoSuccess.offsetWidth;
    demoSuccess.style.animation = '';
  }
  function resetDemo() {
    if (!demoMail || !demoSuccess) return;
    demoSuccess.hidden = true;
    demoMail.hidden = false;
    demoMail.style.animation = 'none';
    void demoMail.offsetWidth;
    demoMail.style.animation = '';
    if (reportBtn) reportBtn.focus();
  }
  if (reportBtn) reportBtn.addEventListener('click', function () { showSuccess('report'); });
  if (safeBtn) safeBtn.addEventListener('click', function () { showSuccess('unsure'); });
  if (replayBtn) replayBtn.addEventListener('click', resetDemo);

  /* ---------- pointer tilt on feature cards ---------- */
  var tiltEls = Array.prototype.slice.call(document.querySelectorAll('.feature-card'));
  if (finePointer && !reduce) {
    tiltEls.forEach(function (el) {
      var raf = null, tx = 0, ty = 0;
      function apply() {
        raf = null;
        el.style.transform = 'perspective(900px) rotateX(' + ty.toFixed(2) + 'deg) rotateY(' + tx.toFixed(2) + 'deg) translateY(-3px)';
      }
      el.addEventListener('pointermove', function (ev) {
        var r = el.getBoundingClientRect();
        var nx = (ev.clientX - r.left) / r.width - 0.5;
        var ny = (ev.clientY - r.top) / r.height - 0.5;
        tx = nx * 5;
        ty = ny * -4;
        el.style.setProperty('--gx', ((nx + 0.5) * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', ((ny + 0.5) * 100).toFixed(1) + '%');
        el.classList.add('is-tilting');
        if (!raf) raf = requestAnimationFrame(apply);
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('is-tilting');
        el.style.transform = '';
        if (raf) { cancelAnimationFrame(raf); raf = null; }
      });
    });
  }

  /* ---------- year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
