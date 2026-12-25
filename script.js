/* ============================================================
   MAYANK PRATAP SINGH CHAUHAN — PERSONAL PORTFOLIO
   Vanilla JavaScript (ES6+) | Zero Dependencies
   ============================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none) or (pointer: coarse)').matches;

  /* -------------------- DOM HELPERS -------------------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* -------------------- 1. PAGE LOADER -------------------- */
  function initLoader() {
    const loader = $('#page-loader');
    const finish = () => {
      document.body.classList.add('loaded');
      if (loader) loader.classList.add('hidden');
    };

    if (prefersReducedMotion || !loader) {
      finish();
      return;
    }

    const startTime = performance.now();
    const minDuration = 420;

    const completeLoad = () => {
      const elapsed = performance.now() - startTime;
      const delay = Math.max(0, minDuration - elapsed);
      window.setTimeout(finish, delay);
    };

    if (document.readyState === 'complete') {
      completeLoad();
    } else {
      window.addEventListener('load', completeLoad, { once: true });
      // Safety fallback in case a slow font stalls load
      window.setTimeout(finish, 1400);
    }
  }

  /* -------------------- 2. DYNAMIC YEAR -------------------- */
  function initYear() {
    const yearEl = $('#current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* -------------------- 3. TOAST NOTIFICATIONS -------------------- */
  function showToast(message, duration = 3000) {
    const container = $('#toast-container');
    if (!container || !message) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add('out');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
      window.setTimeout(() => toast.remove(), 350);
    }, duration);
  }

  function initToastTriggers() {
    $$('[data-toast]').forEach((el) => {
      el.addEventListener('click', () => {
        const msg = el.getAttribute('data-toast');
        if (msg) showToast(msg);
      });
    });
  }

  /* -------------------- 4. THEME TOGGLE -------------------- */
  function initTheme() {
    const toggle = $('#theme-toggle');
    const metaTheme = $('#meta-theme-color');
    const root = document.documentElement;

    const applyTheme = (theme, persist = false) => {
      const next = theme === 'light' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      if (metaTheme) {
        metaTheme.setAttribute('content', next === 'light' ? '#f7f9fc' : '#07090e');
      }
      if (toggle) {
        toggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        toggle.setAttribute('title', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      }
      if (persist) {
        try {
          localStorage.setItem('mpsc-theme', next);
        } catch (err) {
          // Storage may be unavailable in private contexts
        }
      }
    };

    // Sync button aria-label with initial theme set by inline script
    const initial = root.getAttribute('data-theme') || 'dark';
    applyTheme(initial, false);

    if (toggle) {
      toggle.addEventListener('click', () => {
        const current = root.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
        showToast(next === 'dark' ? 'Dark mode enabled' : 'Light mode enabled', 1800);
      });
    }
  }

  /* -------------------- 5. MOBILE MENU -------------------- */
  function initMobileMenu() {
    const hamburger = $('#hamburger');
    const mobileMenu = $('#mobile-menu');
    const mobileLinks = $$('.mobile-nav-link');
    if (!hamburger || !mobileMenu) return;

    const setMenuState = (open) => {
      hamburger.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', String(open));
      hamburger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileMenu.classList.toggle('open', open);
      mobileMenu.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('menu-open', open);
    };

    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');
      setMenuState(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        setMenuState(false);
        hamburger.focus();
      }
    });

    // Close menu automatically when resizing to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && mobileMenu.classList.contains('open')) {
        setMenuState(false);
      }
    });
  }

  /* -------------------- 6. SCROLL EFFECTS (NAV, PROGRESS, BACK TO TOP, TIMELINE) -------------------- */
  function initScrollUI() {
    const header = $('#site-header');
    const progressBar = $('#scroll-progress-bar');
    const backToTop = $('#back-to-top');
    const footerTopBtn = $('#footer-top-btn');
    const timeline = $('#education-timeline');
    const timelineProgress = $('#timeline-progress');

    let ticking = false;

    const updateOnScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (header) {
        header.classList.toggle('scrolled', scrollTop > 24);
      }
      if (progressBar) {
        progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
      }
      if (backToTop) {
        backToTop.classList.toggle('visible', scrollTop > 420);
      }

      // Animate education timeline line fill
      if (timeline && timelineProgress) {
        const rect = timeline.getBoundingClientRect();
        const triggerPoint = window.innerHeight * 0.72;
        const rawProgress = (triggerPoint - rect.top) / Math.max(1, rect.height);
        const clamped = Math.min(1, Math.max(0, rawProgress));
        timelineProgress.style.height = `${(clamped * 100).toFixed(1)}%`;
      }

      ticking = false;
    };

    const requestTick = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick, { passive: true });
    updateOnScroll();

    const scrollToTop = () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    };
    if (backToTop) backToTop.addEventListener('click', scrollToTop);
    if (footerTopBtn) footerTopBtn.addEventListener('click', scrollToTop);
  }

  /* -------------------- 7. ACTIVE SECTION HIGHLIGHTING -------------------- */
  function initActiveNav() {
    const sections = $$('main section[id]').filter((sec) =>
      $(`[data-section="${sec.id}"]`)
    );
    const navLinks = $$('[data-section]');
    if (!sections.length || !navLinks.length) return;

    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('data-section') === id);
      });
    };

    if ('IntersectionObserver' in window) {
      const visibleMap = new Map();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visibleMap.set(entry.target.id, entry.intersectionRatio);
            } else {
              visibleMap.delete(entry.target.id);
            }
          });

          if (visibleMap.size > 0) {
            let bestId = '';
            let bestRatio = -1;
            visibleMap.forEach((r, id) => {
              if (r > bestRatio) {
                bestRatio = r;
                bestId = id;
              }
            });
            if (bestId) setActive(bestId);
          }
        },
        {
          rootMargin: '-22% 0px -48% 0px',
          threshold: [0.1, 0.25, 0.5, 0.75]
        }
      );

      sections.forEach((sec) => observer.observe(sec));
    }

    // Fallback check when scrolled right to the top or bottom
    window.addEventListener('scroll', () => {
      if (window.scrollY < 100) {
        setActive('home');
      } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActive('contact');
      }
    }, { passive: true });
  }

  /* -------------------- 8. HERO ROTATING / TYPING TEXT -------------------- */
  function initRoleRotator() {
    const el = $('#rotator-text');
    if (!el) return;

    const phrases = [
      'Aspiring Software Developer.',
      'B.Tech CSE Student.',
      'Problem Solver in Progress.',
      'Future Software Engineer.'
    ];

    if (prefersReducedMotion) {
      el.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = false;

    const tick = () => {
      const current = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        el.textContent = current.slice(0, charIndex);
      } else {
        charIndex += 1;
        el.textContent = current.slice(0, charIndex);
      }

      let delay = isDeleting ? 34 : 62;

      if (!isDeleting && charIndex === current.length) {
        delay = 1900;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 360;
      }

      window.setTimeout(tick, delay);
    };

    window.setTimeout(() => {
      isDeleting = true;
      tick();
    }, 2200);
  }

  /* -------------------- 9. SCROLL REVEAL & COUNTERS -------------------- */
  function animateCounter(el) {
    const target = parseFloat(el.getAttribute('data-target') || '0');
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);

    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }

    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = target * eased;
      el.textContent = val.toFixed(decimals);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals);
      }
    };

    window.requestAnimationFrame(step);
  }

  function initScrollReveal() {
    const revealEls = $$('.reveal');
    const counters = $$('.counter');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('in-view'));
      counters.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in-view');

          // Trigger stat counters inside revealed cards
          $$('.counter', entry.target).forEach((counter) => {
            if (!counter.dataset.counted) {
              counter.dataset.counted = 'true';
              animateCounter(counter);
            }
          });

          obs.unobserve(entry.target);
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* -------------------- 10. SKILL CATEGORY FILTERS -------------------- */
  function initSkillFilters() {
    const grid = $('#skills-grid');
    const buttons = $$('.filter-btn');
    const cards = $$('.skill-card');
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';
        let visibleCount = 0;

        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });

        cards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const show = filter === 'all' || category === filter;
          card.classList.toggle('hidden-card', !show);
          if (show) {
            visibleCount += 1;
            card.classList.add('in-view');
          }
        });

        if (grid) {
          grid.classList.toggle('is-filtered', filter !== 'all');
          grid.classList.toggle('is-filtered-2', filter !== 'all' && visibleCount === 2);
        }
      });
    });
  }

  /* -------------------- 11. SPOTLIGHT CARDS & DESKTOP CURSOR GLOW -------------------- */
  function initSpotlightAndCursor() {
    if (isTouchDevice || prefersReducedMotion) return;

    const cards = $$('.spotlight-card');
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });

    const glow = $('#cursor-glow');
    if (!glow) return;

    let gx = -500;
    let gy = -500;
    let tx = -500;
    let ty = -500;
    let active = false;

    const animateGlow = () => {
      gx += (tx - gx) * 0.14;
      gy += (ty - gy) * 0.14;
      glow.style.left = `${gx}px`;
      glow.style.top = `${gy}px`;
      if (active) window.requestAnimationFrame(animateGlow);
    };

    document.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!active) {
        active = true;
        glow.classList.add('visible');
        window.requestAnimationFrame(animateGlow);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      active = false;
      glow.classList.remove('visible');
    });
  }

  /* -------------------- 12. HERO PARTICLE CONSTELLATION CANVAS -------------------- */
  function initHeroCanvas() {
    const canvas = $('#hero-canvas');
    const hero = $('#home');
    if (!canvas || !hero || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let isVisible = true;

    const createParticles = () => {
      const count = Math.min(46, Math.max(18, Math.floor((width * height) / 26000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.8 + 0.9
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = hero.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const draw = () => {
      if (!isVisible) return;
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const dotColor = isLight ? 'rgba(37, 99, 235, 0.36)' : 'rgba(96, 165, 250, 0.48)';
      const lineRGB = isLight ? '37, 99, 235' : '96, 165, 250';

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * (isLight ? 0.12 : 0.16);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    resize();
    draw();

    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            if (!rafId) rafId = window.requestAnimationFrame(draw);
          } else if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        });
      });
      obs.observe(hero);
    }
  }

  /* -------------------- 13. COPY TO CLIPBOARD -------------------- */
  function initCopyButtons() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy');
        if (!value) return;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
          } else {
            const ta = document.createElement('textarea');
            ta.value = value;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          showToast(`Copied: ${value}`);
        } catch (err) {
          showToast('Could not copy automatically. Please copy manually.');
        }
      });
    });
  }

  /* -------------------- 14. CONTACT FORM VALIDATION + MAILTO FALLBACK -------------------- */
  function initContactForm() {
    const form = $('#contact-form');
    const feedback = $('#form-feedback');
    if (!form) return;

    const fields = {
      name: {
        el: $('#contact-name'),
        err: $('#error-name'),
        validate: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).')
      },
      email: {
        el: $('#contact-email'),
        err: $('#error-email'),
        validate: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.')
      },
      subject: {
        el: $('#contact-subject'),
        err: $('#error-subject'),
        validate: (v) => (v.trim().length >= 3 ? '' : 'Please enter a brief subject (at least 3 characters).')
      },
      message: {
        el: $('#contact-message'),
        err: $('#error-message'),
        validate: (v) => (v.trim().length >= 10 ? '' : 'Please write a message of at least 10 characters.')
      }
    };

    const validateField = (key) => {
      const f = fields[key];
      if (!f || !f.el || !f.err) return true;
      const msg = f.validate(f.el.value);
      f.err.textContent = msg;
      f.el.closest('.form-group')?.classList.toggle('invalid', Boolean(msg));
      f.el.setAttribute('aria-invalid', String(Boolean(msg)));
      return !msg;
    };

    Object.keys(fields).forEach((key) => {
      const f = fields[key];
      if (!f.el) return;
      f.el.addEventListener('blur', () => validateField(key));
      f.el.addEventListener('input', () => {
        if (f.el.closest('.form-group')?.classList.contains('invalid')) {
          validateField(key);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const keys = Object.keys(fields);
      const results = keys.map((k) => validateField(k));
      const allValid = results.every(Boolean);

      if (!allValid) {
        if (feedback) {
          feedback.className = 'form-feedback error';
          feedback.textContent = 'Please fix the highlighted fields before continuing.';
        }
        const firstInvalid = keys.find((k) => fields[k].el?.getAttribute('aria-invalid') === 'true');
        if (firstInvalid) fields[firstInvalid].el?.focus();
        return;
      }

      const name = fields.name.el.value.trim();
      const email = fields.email.el.value.trim();
      const subject = fields.subject.el.value.trim();
      const message = fields.message.el.value.trim();

      const body = `Hi Mayank,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
      const mailtoHref = `mailto:chauhanmpsingh20@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (feedback) {
        feedback.className = 'form-feedback success';
        feedback.innerHTML = '';
        const text = document.createTextNode(
          'Your message passed validation! Opening your default email client to send it to chauhanmpsingh20@gmail.com. If nothing opened, '
        );
        const link = document.createElement('a');
        link.href = mailtoHref;
        link.textContent = 'click here to launch your email app';
        link.style.textDecoration = 'underline';
        link.style.fontWeight = '600';
        feedback.appendChild(text);
        feedback.appendChild(link);
        feedback.appendChild(document.createTextNode('.'));
      }

      showToast('Opening your email app with the pre-filled message...');
      window.location.href = mailtoHref;
    });
  }

  /* -------------------- INITIALIZE ALL -------------------- */
  initLoader();
  initYear();
  initTheme();
  initMobileMenu();
  initScrollUI();
  initActiveNav();
  initRoleRotator();
  initScrollReveal();
  initSkillFilters();
  initSpotlightAndCursor();
  initHeroCanvas();
  initCopyButtons();
  initToastTriggers();
  initContactForm();
})();
