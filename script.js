/**
 * ICICISF 2027 Landing Page
 * - Mobile nav toggle
 * - Sticky header state
 * - Countdown timer
 * - Google Form registration link (single source of truth)
 * - Scroll reveal + mobile CTA behavior + subtle 3D parallax
 */
(() => {
  'use strict';

  // =========================================================
  // 1) GOOGLE FORM LINK
  // =========================================================
  const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSem8afN43xXpB-cucWLI2LUwTTNcqrgooV1TkLvqu7WuLTncw/viewform?usp=publish-editor';

  // Apply the link to every Register button on the page
  document.querySelectorAll('.js-register-link').forEach((el) => {
    el.setAttribute('href', GOOGLE_FORM_URL);
  });

  // =========================================================
  // 2) STICKY HEADER
  // =========================================================
  const header = document.getElementById('site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // =========================================================
  // 3) MOBILE NAV
  // =========================================================
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');

  const openMenu = () => {
    if (!toggle || !menu) return;
    menu.classList.add('open');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
  };

  const closeMenu = () => {
    if (!toggle || !menu) return;
    menu.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Close when a nav link is clicked
    menu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('open')) return;
      const withinHeader = header && header.contains(e.target);
      if (!withinHeader) closeMenu();
    });

    // Reset menu state when resizing to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 820) {
          closeMenu();
        }
      }, 100);
    });
  }

  // =========================================================
  // 4) COUNTDOWN (to 19 Feb 2027, 09:00:00 IST = +05:30)
  // =========================================================
  const target = new Date('2027-02-19T09:00:00+05:30').getTime();

  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');
  const noteEl = document.getElementById('countdown-note');

  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

  function updateCountdown() {
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      if (noteEl) noteEl.textContent = 'The conference is live. Welcome to ICICISF 2027!';
      return false;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    daysEl.textContent = String(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(mins);
    secsEl.textContent = pad(secs);
    return true;
  }

  const keepGoing = updateCountdown();
  if (keepGoing) {
    setInterval(updateCountdown, 1000);
  }

  // =========================================================
  // 5) MOBILE POLISH + REVEAL
  // =========================================================
  document.documentElement.classList.add('js');

  const revealTargets = [
    ...document.querySelectorAll('.about-card, .track-card, .timeline-item, .reg-card, .submission-card, .org-card, .org-panel, .contact-card, .venue-card')
  ];
  revealTargets.forEach((el) => el.classList.add('reveal'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // Hide mobile CTA when registration section is visible
  const mobileCta = document.getElementById('mobile-cta');
  const regSection = document.getElementById('registration');
  if (mobileCta && regSection && 'IntersectionObserver' in window) {
    const ctaIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        mobileCta.classList.toggle('is-hidden', entry.isIntersecting);
      });
    }, { threshold: 0.15 });
    ctaIO.observe(regSection);
  }

  // Gentle pointer parallax for hero 3D shapes (desktop only)
  const hero = document.querySelector('.hero');
  const shapes = document.querySelectorAll('.float-shape');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && shapes.length && canHover && !reduceMotion) {
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      shapes.forEach((el, i) => {
        const depth = (i + 1) * 4;
        el.style.marginLeft = `${-x * depth}px`;
        el.style.marginTop = `${-y * depth}px`;
      });
    });
    hero.addEventListener('mouseleave', () => {
      shapes.forEach((el) => { el.style.marginLeft = ''; el.style.marginTop = ''; });
    });
  }

  // =========================================================
  // 6) MOBILE "SHOW MORE" TOGGLES
  // =========================================================
  function setupToggle(btnId, targetId, collapsedLabel, expandedLabel) {
    const btn = document.getElementById(btnId);
    const target = document.getElementById(targetId);
    if (!btn || !target) return;
    btn.addEventListener('click', () => {
      const expanded = target.classList.toggle('show-all');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.textContent = expanded ? expandedLabel : collapsedLabel;
    });
  }

  setupToggle('tracks-toggle', 'tracks-grid', 'Show all tracks', 'Show fewer tracks');
  setupToggle('org-toggle', 'org-more', 'Show full committee', 'Hide full committee');
})();
