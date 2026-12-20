/* ==========================================================================
   THE HIDDEN ROOM — Main Controller & Module Bootstrap
   ========================================================================== */

import { BlackHoleBackground } from './black-hole.js';
import { OrbitalProjectGallery } from './orbital-gallery.js';
import { initInteractiveHeadings } from './interactive-text.js';

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Scroll Progress & Nav State ---------- */
  const progressEl = document.getElementById('scrollProgress');
  const navEl = document.getElementById('siteNav');

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressEl && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      progressEl.style.width = pct.toFixed(2) + '%';
    }
    if (navEl) {
      navEl.classList.toggle('site-nav--scrolled', scrollTop > 24);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ---------- 2. Active Section Highlighting ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const sectionIds = navLinks.map((link) => link.getAttribute('href').slice(1));
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute('href') === '#' + id;
              if (isMatch) {
                link.setAttribute('aria-current', 'true');
              } else {
                link.removeAttribute('aria-current');
              }
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ---------- 3. Mobile Navigation Drawer ---------- */
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const drawerLinks = drawer ? drawer.querySelectorAll('a') : [];

  function setDrawerOpen(open) {
    if (!menuBtn || !drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });

    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- 4. Subtle Section Reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealVisibleNow = () => {
      const vh = window.innerHeight || 900;
      revealEls.forEach((el) => {
        if (!el.classList.contains('is-visible')) {
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 0.96) {
            el.classList.add('is-visible');
          }
        }
      });
    };

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
    revealVisibleNow();
    window.addEventListener('hashchange', () => setTimeout(revealVisibleNow, 120));
  }

  /* ---------- 5. Full-Page Black Hole & Orbital Project Gallery ---------- */
  const blackHoleCanvas = document.getElementById('blackHoleCanvas');
  if (blackHoleCanvas) {
    new BlackHoleBackground(blackHoleCanvas);
  }

  const orbitalRoot = document.getElementById('orbitalGallery');
  if (orbitalRoot) {
    new OrbitalProjectGallery(orbitalRoot);
  }

  initInteractiveHeadings();

  /* ---------- 6. The Hidden Room Discovery Modal ---------- */
  const hiddenTrigger = document.getElementById('hiddenRoomTrigger');
  const hiddenBackdrop = document.getElementById('hiddenRoomBackdrop');
  const hiddenClose = document.getElementById('hiddenRoomClose');
  let lastFocusedEl = null;

  function openHiddenRoom() {
    if (!hiddenBackdrop) return;
    lastFocusedEl = document.activeElement;
    hiddenBackdrop.classList.add('is-open');
    hiddenBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (hiddenClose) hiddenClose.focus();
  }

  function closeHiddenRoom() {
    if (!hiddenBackdrop) return;
    hiddenBackdrop.classList.remove('is-open');
    hiddenBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  if (hiddenTrigger && hiddenBackdrop) {
    hiddenTrigger.addEventListener('click', openHiddenRoom);
    if (hiddenClose) {
      hiddenClose.addEventListener('click', closeHiddenRoom);
    }
    hiddenBackdrop.addEventListener('click', (e) => {
      if (e.target === hiddenBackdrop) closeHiddenRoom();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hiddenBackdrop.classList.contains('is-open')) {
        closeHiddenRoom();
      }
    });
  }
})();
