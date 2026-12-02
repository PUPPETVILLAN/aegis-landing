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
