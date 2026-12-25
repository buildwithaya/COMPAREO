/* ==========================================================================
   Compareo — Interactive Motion & Micro-Interactions
   Standalone layer (does not modify core search/API logic in script.js):
   - Top scroll progress bar
   - Scroll-linked footer scrubber & vertical display parallax
   - Staggered scroll-reveal via IntersectionObserver
   - Dynamic card pop-in when comparison results update
   - Animated Rupiah counter on Bento summary strip
   - Subtle 3D tilt + spotlight on showcase & category cards (desktop)
   - Magnetic micro-pull on circular header/hero buttons
   ========================================================================== */

(() => {
  'use strict';

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* 1. Inject Scroll Progress Bar into sticky header */
  const initScrollProgress = () => {
    const header = document.querySelector('.site-header');
    if (!header) return null;
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    header.appendChild(bar);
    return bar;
  };

  /* 2. Unified scroll listener for progress bar, footer scrubber & parallax */
  const initScrollEffects = (progressBar) => {
    const scrubberThumb = document.querySelector('.scrubber-thumb');
    const verticalDisplay = document.querySelector('.vertical-display');
    let ticking = false;

    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }

      if (scrubberThumb) {
        scrubberThumb.style.left = `${(ratio * 100).toFixed(2)}%`;
      }

      if (verticalDisplay && !prefersReduced) {
        const rect = verticalDisplay.parentElement.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const shift = Math.max(-28, Math.min(28, centerOffset * 36));
        verticalDisplay.style.transform = `rotate(180deg) translateY(${shift.toFixed(1)}px)`;
      }

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  };

  /* 3. Scroll-Reveal Observer */
  const initScrollReveal = () => {
    const targets = document.querySelectorAll(
      '.bento-card, .filter-bar, .results-meta, .lookbook-card, .unggulan-card, .editorial-callout, .guide-card, .section-head, .guide-meta-strip, .pill-page-badge'
    );

    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    // Assign crisp sibling stagger delays
    const parentGroups = new Map();
    targets.forEach((el) => {
      el.classList.add('reveal');
      const key = el.parentElement;
      const idx = parentGroups.get(key) || 0;
      parentGroups.set(key, idx + 1);
      el.style.setProperty('--reveal-delay', `${Math.min(idx * 55, 320)}ms`);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach((el) => io.observe(el));
  };

  /* 4. Staggered entrance animation for dynamically rendered product cards */
  const initResultsStagger = () => {
    const grid = document.getElementById('resultsGrid');
    if (!grid || prefersReduced) return;

    const animateCards = () => {
      const cards = grid.querySelectorAll('.product-card');
      cards.forEach((card, i) => {
        card.classList.remove('card-enter');
        // Force style reset so re-render plays smoothly
        void card.offsetWidth;
        card.style.setProperty('--card-delay', `${Math.min(i * 45, 360)}ms`);
        card.classList.add('card-enter');
      });
    };

    animateCards();
    const mo = new MutationObserver(() => animateCards());
    mo.observe(grid, { childList: true });
  };

  /* 5. Animated Rupiah count-up for Bento stats */
  const initStatCounters = () => {
    if (prefersReduced) return;
    const ids = ['statMinPrice', 'statAvgPrice', 'statSavings'];
    const formatter = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    });

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      let lastValue = null;
      let isAnimating = false;
      let rafId = null;

      const parseRp = (text) => {
        const digits = String(text || '').replace(/[^\d]/g, '');
        return digits ? Number(digits) : null;
      };

      const animateTo = (target) => {
        if (rafId) cancelAnimationFrame(rafId);
        const start = lastValue !== null && Math.abs(lastValue - target) < target * 4 ? lastValue : Math.round(target * 0.45);
        const duration = 420;
        const t0 = performance.now();
        isAnimating = true;

        const step = (now) => {
          const p = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          const current = Math.round(start + (target - start) * eased);
          el.textContent = formatter.format(current);
          if (p < 1) {
            rafId = requestAnimationFrame(step);
          } else {
            el.textContent = formatter.format(target);
            lastValue = target;
            isAnimating = false;
            el.classList.remove('stat-pop');
            void el.offsetWidth;
            el.classList.add('stat-pop');
          }
        };

        rafId = requestAnimationFrame(step);
      };

      const mo = new MutationObserver(() => {
        if (isAnimating) return;
        const nextVal = parseRp(el.textContent);
        if (nextVal === null || nextVal === lastValue) return;
        animateTo(nextVal);
      });

      mo.observe(el, { childList: true, characterData: true, subtree: true });
    });
  };

  /* 6. Subtle 3D tilt + spotlight glare on Showcase & Category cards */
  const initTiltCards = () => {
    if (prefersReduced || !isFinePointer) return;
    const cards = document.querySelectorAll('.showcase-card, .lookbook-card');

    cards.forEach((card) => {
      card.classList.add('tilt-ready');

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 6;
        const rotateX = (0.5 - y) * 6;

        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        card.style.transform = `perspective(700px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  };

  /* 7. Magnetic micro-pull on circular action buttons */
  const initMagneticButtons = () => {
    if (prefersReduced || !isFinePointer) return;
    const btns = document.querySelectorAll('.header-search-circle, .hero-mini-circle, .lookbook-arrow');

    btns.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  };

  /* 8. Click ripple micro-feedback on pills & CTA buttons */
  const initRippleFeedback = () => {
    if (prefersReduced) return;
    document.addEventListener('click', (e) => {
      const target = e.target.closest('.btn-search, .chip-btn, .mp-pill, .card-cta, .tbl-cta');
      if (!target) return;
      target.classList.remove('btn-press-pop');
      void target.offsetWidth;
      target.classList.add('btn-press-pop');
    });
  };

  /* 9. Smooth scroll for anchor nav links */
  const initAnchorFeedback = () => {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('href').slice(1);
        if (!id) return;
        const target = document.getElementById(id);
        if (!target) return;
        target.classList.remove('section-pulse');
        setTimeout(() => {
          target.classList.add('section-pulse');
          setTimeout(() => target.classList.remove('section-pulse'), 650);
        }, 250);
      });
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const progressBar = initScrollProgress();
    initScrollEffects(progressBar);
    initScrollReveal();
    initResultsStagger();
    initStatCounters();
    initTiltCards();
    initMagneticButtons();
    initRippleFeedback();
    initAnchorFeedback();
  });
})();
