/* Aegis landing interactions: calm by default, springy only when invited. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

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
  var lastY = window.scrollY;
  function onScroll() {
    if (!navWrap) return;
    var y = window.scrollY;
    navWrap.classList.toggle('is-scrolled', y > 12);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menuBtn = document.getElementById('menuBtn');
  var mobileMenu = document.getElementById('mobileMenu');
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

  /* ---------- hero tilt ---------- */
  var heroArt = document.getElementById('heroArt');
  if (heroArt && finePointer && !reduce) {
    var targetX = 0, targetY = 0, currentX = 0, currentY = 0, raf = null;
    function frame() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      heroArt.style.setProperty('--rx', currentY.toFixed(2) + 'deg');
      heroArt.style.setProperty('--ry', currentX.toFixed(2) + 'deg');
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = null;
      }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    heroArt.addEventListener('pointermove', function (ev) {
      var r = heroArt.getBoundingClientRect();
      var nx = (ev.clientX - r.left) / r.width - 0.5;
      var ny = (ev.clientY - r.top) / r.height - 0.5;
      targetX = nx * 7;
      targetY = ny * -5;
      heroArt.classList.add('is-tilting');
      kick();
    });
    heroArt.addEventListener('pointerleave', function () {
      targetX = 0; targetY = 0;
      heroArt.classList.remove('is-tilting');
      kick();
    });
  }

  /* ---------- tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.core-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.core-panel'));
  function activateTab(tab) {
    var id = tab.getAttribute('data-tab');
    tabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
      t.setAttribute('tabindex', active ? '0' : '-1');
    });
    panels.forEach(function (p) {
      var active = p.id === 'panel-' + id;
      p.classList.toggle('is-active', active);
      if (active) p.removeAttribute('hidden');
      else p.setAttribute('hidden', '');
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activateTab(tab); });
    tab.addEventListener('keydown', function (ev) {
      var next = null;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (ev.key === 'Home') next = tabs[0];
      if (ev.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      ev.preventDefault();
      next.focus();
      activateTab(next);
    });
  });

  /* ---------- cinematic loop ---------- */
  var cinema = document.getElementById('product');
  var cinemaStage = document.getElementById('cinemaStage');
  var sceneDeck = document.getElementById('sceneDeck');
  var sceneCards = Array.prototype.slice.call(document.querySelectorAll('.scene-card'));
  var sceneTabs = Array.prototype.slice.call(document.querySelectorAll('.scene-tab'));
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

  function clampScene(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  function paintDeck(position) {
    var active = Math.round(position);
    sceneCards.forEach(function (card, idx) {
      var offset = idx - position;
      var abs = Math.abs(offset);
      var isActive = idx === active;
      var x = offset * 38;
      var y = offset * 16;
      var z = -abs * 180;
      var ry = -offset * (isActive ? 7 : 22);
      var rz = offset * (isActive ? .5 : 1.4);
      var scale = isActive ? 1 - abs * .018 : Math.max(.7, 1 - abs * .045);
      card.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,' + z.toFixed(2) + 'px) rotateY(' + ry.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
      card.style.opacity = isActive ? '1' : String(Math.max(0, .22 - abs * .08));
      card.style.filter = isActive ? 'none' : 'blur(' + Math.min(7, abs * 7).toFixed(1) + 'px) brightness(.55)';
      card.style.zIndex = String(20 - Math.round(abs * 2));
      card.style.pointerEvents = isActive ? 'auto' : 'none';
    });
  }

  function scrollToScene(i) {
    if (!cinema || !sceneCards.length) return;
    var total = cinema.offsetHeight - window.innerHeight;
    var target = cinema.offsetTop + (i / (sceneCards.length - 1)) * total;
    window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
  }

  function setScene(i, shouldScroll) {
    if (!sceneCards.length) return;
    i = clampScene(i, 0, sceneCards.length - 1);
    sceneIndex = i;
    if (sceneCount) sceneCount.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(sceneCards.length).padStart(2, '0');
    if (sceneTitle) sceneTitle.textContent = sceneInfo[i].title;
    if (sceneDesc) sceneDesc.textContent = sceneInfo[i].desc;
    if (!reduce) {
      [sceneTitle, sceneDesc, sceneCount].forEach(function (el) {
        if (!el || !el.animate) return;
        el.animate([
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' });
      });
    }
    sceneTabs.forEach(function (tab, idx) {
      var on = idx === i;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (cinemaCompact) {
      paintDeck(i);
      if (sceneTrack) sceneTrack.style.width = (i / (sceneCards.length - 1) * 100) + '%';
    }
    if (shouldScroll) scrollToScene(i);
  }

  function updateCinema() {
    if (!cinema || !sceneCards.length || cinemaCompact) return;
    var rect = cinema.getBoundingClientRect();
    var total = cinema.offsetHeight - window.innerHeight;
    var p = clampScene(-rect.top / total, 0, 1);
    var position = p * (sceneCards.length - 1);
    var idx = Math.round(position);
    if (idx !== sceneIndex) setScene(idx, false);
    paintDeck(position);
    if (sceneTrack) sceneTrack.style.width = (p * 100).toFixed(2) + '%';
    cinema.classList.toggle('is-done', p > 0.94);
    cinema.style.setProperty('--cinema-p', p.toFixed(3));
  }

  sceneTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () { setScene(idx, !cinemaCompact); });
  });

  function syncCinemaMode() {
    cinemaCompact = compactQuery.matches || reduce;
    if (cinemaCompact) setScene(sceneIndex, false);
    else updateCinema();
  }

  if (compactQuery.addEventListener) compactQuery.addEventListener('change', syncCinemaMode);
  else if (compactQuery.addListener) compactQuery.addListener(syncCinemaMode);

  var cinemaRaf = null;
  function queueCinema() {
    if (cinemaRaf) return;
    cinemaRaf = requestAnimationFrame(function () { cinemaRaf = null; updateCinema(); });
  }
  window.addEventListener('scroll', queueCinema, { passive: true });
  window.addEventListener('resize', queueCinema);
  setScene(0, false);
  syncCinemaMode();

  /* pointer tilt on the scene deck */
  if (cinemaStage && sceneDeck && finePointer && !reduce) {
    var deckX = 0, deckY = 0, deckTX = 0, deckTY = 0, deckRaf = null;
    function deckFrame() {
      deckX += (deckTX - deckX) * 0.12;
      deckY += (deckTY - deckY) * 0.12;
      sceneDeck.style.setProperty('--deck-x', deckY.toFixed(2) + 'deg');
      sceneDeck.style.setProperty('--deck-y', deckX.toFixed(2) + 'deg');
      if (Math.abs(deckTX - deckX) > 0.04 || Math.abs(deckTY - deckY) > 0.04) {
        deckRaf = requestAnimationFrame(deckFrame);
      } else {
        deckRaf = null;
      }
    }
    function kickDeck() { if (!deckRaf) deckRaf = requestAnimationFrame(deckFrame); }
    cinemaStage.addEventListener('pointermove', function (ev) {
      var r = cinemaStage.getBoundingClientRect();
      var nx = (ev.clientX - r.left) / r.width - 0.5;
      var ny = (ev.clientY - r.top) / r.height - 0.5;
      deckTX = nx * 7;
      deckTY = ny * -5;
      cinemaStage.classList.add('is-tilting');
      kickDeck();
    });
    cinemaStage.addEventListener('pointerleave', function () {
      deckTX = 0; deckTY = 0;
      cinemaStage.classList.remove('is-tilting');
      kickDeck();
    });
  }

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


  /* ---------- 3D card stack ---------- */
  var stack = document.getElementById('stack');
  if (stack && !reduce) {
    var rx = 9, ry = -13, vx = 0, vy = 0;
    var dragging = false, lastX = 0, lastY = 0, glideRaf = null;
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    function paintStack() {
      stack.style.setProperty('--sx', rx.toFixed(2) + 'deg');
      stack.style.setProperty('--sy', ry.toFixed(2) + 'deg');
    }
    function glide() {
      vx *= 0.93; vy *= 0.93;
      ry = clamp(ry + vx, -38, 38);
      rx = clamp(rx + vy, -24, 24);
      paintStack();
      if (Math.abs(vx) > 0.02 || Math.abs(vy) > 0.02) glideRaf = requestAnimationFrame(glide);
      else glideRaf = null;
    }
    stack.addEventListener('pointerdown', function (ev) {
      if (glideRaf) { cancelAnimationFrame(glideRaf); glideRaf = null; }
      dragging = true; lastX = ev.clientX; lastY = ev.clientY;
      vx = 0; vy = 0;
      stack.classList.add('is-dragging');
      try { stack.setPointerCapture(ev.pointerId); } catch (e) {}
      if (ev.pointerType === 'mouse') ev.preventDefault();
    });
    stack.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      var dx = ev.clientX - lastX;
      var dy = ev.clientY - lastY;
      lastX = ev.clientX; lastY = ev.clientY;
      ry = clamp(ry + dx * 0.35, -38, 38);
      rx = clamp(rx - dy * 0.25, -24, 24);
      vx = dx * 0.35; vy = -dy * 0.25;
      paintStack();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      stack.classList.remove('is-dragging');
      glideRaf = requestAnimationFrame(glide);
    }
    stack.addEventListener('pointerup', endDrag);
    stack.addEventListener('pointercancel', endDrag);
    stack.addEventListener('lostpointercapture', endDrag);
    paintStack();
  }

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
