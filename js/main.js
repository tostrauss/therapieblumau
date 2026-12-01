// ============================================================
//  Therapiezentrum Blumau / Linz — Main JS
//  No frameworks, vanilla ES6+
// ============================================================

// ── Splash Screen (index only) ───────────────────────────────
const splash = document.getElementById('splash');
if (splash) {
  setTimeout(() => {
    splash.classList.add('splash--fade');
    splash.addEventListener('transitionend', () => splash.remove(), { once: true });
  }, 1000);
}

document.addEventListener('DOMContentLoaded', () => {

  // ── 1. Font Resizing ──────────────────────────────────────
  let scale = 1;
  const root = document.documentElement;

  window.adjustFontSize = (dir) => {
    if (dir === 0) { scale = 1; }
    else {
      scale += dir * 0.1;
      scale = Math.max(0.85, Math.min(1.5, scale));
    }
    root.style.setProperty('--font-scale', scale);
  };

  // ── 2. High Contrast ─────────────────────────────────────
  window.toggleContrast = () => {
    document.body.classList.toggle('high-contrast');
    const btn = document.getElementById('contrastBtn');
    if (!btn) return;
    const on = document.body.classList.contains('high-contrast');
    btn.setAttribute('aria-pressed', on);
    btn.textContent = on ? '⚫ Normal' : '👁 Kontrast';
  };

  // ── 3. Mobile Menu ────────────────────────────────────────
  const toggle = document.querySelector('.mobile-toggle');
  const nav = document.querySelector('.main-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const opening = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open');
      toggle.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', opening);
      document.body.style.overflow = opening ? 'hidden' : '';
    });

    // Close on link click
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggle.focus();
      }
    });
  }

  // ── 4. Active Nav Link ────────────────────────────────────
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      link.classList.add('main-nav__link--active');
    }
  });

  // ── 5. Scroll Reveal (IntersectionObserver) ───────────────
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    // Signal to CSS that JS is ready — only THEN hide .reveal elements
    document.body.classList.add('js-ready');

    // Small delay to let browser paint the hidden state before observing
    requestAnimationFrame(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

      reveals.forEach(el => observer.observe(el));
    });
  }
  // If no IntersectionObserver: body never gets .js-ready, so everything stays visible

  // ── 6. Auto-open <details> accordion when navigated via hash ─
  const openTargetAccordion = (hash) => {
    if (!hash) return;
    const target = document.querySelector(hash);
    if (target && target.tagName === 'DETAILS') {
      target.open = true;
      setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  };
  openTargetAccordion(window.location.hash);

  // ── 7. Smooth scroll for same-page anchors ────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        if (target.tagName === 'DETAILS') target.open = true;
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ── 8. Profile Modals ─────────────────────────────────────
  const closeModal = (backdrop) => {
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    const trigger = document.querySelector(`[data-modal="${backdrop.id}"]`);
    if (trigger) trigger.focus();
  };

  document.querySelectorAll('.profile-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = document.getElementById(btn.dataset.modal);
      if (!modal) return;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      modal.querySelector('.profile-modal__close').focus();
    });
  });

  document.querySelectorAll('.team-grid-card[data-modal]').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      const modal = document.getElementById(card.dataset.modal);
      if (!modal) return;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      modal.querySelector('.profile-modal__close').focus();
    });
  });

  document.querySelectorAll('.profile-modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
    backdrop.querySelector('.profile-modal__close').addEventListener('click', () => closeModal(backdrop));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.profile-modal-backdrop.is-open').forEach(closeModal);
    }
  });

  // ── 9. Auto-open profile modal when navigated via hash (e.g. team.html#modal-eva) ─
  const openModalFromHash = (hash) => {
    if (!hash || !hash.startsWith('#modal-')) return;
    const modal = document.querySelector(hash);
    if (modal && modal.classList.contains('profile-modal-backdrop')) {
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => modal.querySelector('.profile-modal__close')?.focus(), 50);
    }
  };
  openModalFromHash(window.location.hash);
  window.addEventListener('hashchange', () => openModalFromHash(window.location.hash));

  // ── 10. Beschwerdebilder-Karussell (therapie.html) ─────────────────────────
  // Endlos zum Durchklicken: Pfeile, Klick auf das Vorschaubild, Pfeiltasten,
  // am Handy wischen. Kein automatisches Weiterlaufen.
  document.querySelectorAll('.complaint-carousel').forEach((carousel) => {
    const items = Array.from(carousel.querySelectorAll('.complaint-card'));
    const n = items.length;
    if (!n) return;
    const status = carousel.querySelector('.complaint-carousel__status');
    let current = 0;

    const render = () => {
      items.forEach((item, i) => {
        let d = (i - current + n) % n;
        if (d > n / 2) d -= n;
        item.classList.remove('is-current', 'is-prev', 'is-next', 'is-before', 'is-after');
        if (d === 0) item.classList.add('is-current');
        else if (d === -1) item.classList.add('is-prev');
        else if (d === 1) item.classList.add('is-next');
        else item.classList.add(d < 0 ? 'is-before' : 'is-after');
        item.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      });
      if (status) status.textContent = `Bild ${current + 1} von ${n}: ${items[current].textContent.trim()}`;
    };
    const go = (step) => {
      current = (current + step + n) % n;
      render();
    };

    carousel.querySelector('.complaint-carousel__btn--prev')?.addEventListener('click', () => go(-1));
    carousel.querySelector('.complaint-carousel__btn--next')?.addEventListener('click', () => go(1));
    items.forEach((item) => {
      item.addEventListener('click', () => {
        if (item.classList.contains('is-prev')) go(-1);
        else if (item.classList.contains('is-next')) go(1);
      });
    });
    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
    });
    let startX = null;
    carousel.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      startX = null;
    });

    render();
  });

  // ── 11. Kleine Foto-Galerie in einer Karte (praxis.html: Behandlungsräume) ──
  document.querySelectorAll('.mini-slider').forEach((slider) => {
    const imgs = Array.from(slider.querySelectorAll('img'));
    if (imgs.length < 2) return;
    let current = Math.max(0, imgs.findIndex((img) => img.classList.contains('is-active')));
    const show = (n) => {
      current = (n + imgs.length) % imgs.length;
      imgs.forEach((img, i) => {
        img.classList.toggle('is-active', i === current);
        img.setAttribute('aria-hidden', i === current ? 'false' : 'true');
      });
    };
    slider.querySelector('.mini-slider__btn--prev')?.addEventListener('click', () => show(current - 1));
    slider.querySelector('.mini-slider__btn--next')?.addEventListener('click', () => show(current + 1));
    let startX = null;
    slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });
    show(current);
  });

  // ── 12. Schwebender Button "Termin vereinbaren": bleibt über der Fußzeile stehen ──
  // Sobald die Fußzeile ins Bild kommt, wird der Button um genau so viel nach oben geschoben,
  // damit er die Links unten (Impressum, Datenschutz …) nicht verdeckt.
  const floatingCta = document.querySelector('.floating-cta');
  const siteFooter = document.querySelector('.site-footer');
  if (floatingCta && siteFooter) {
    const placeCta = () => {
      const overlap = window.innerHeight - siteFooter.getBoundingClientRect().top;
      floatingCta.style.setProperty('--cta-lift', overlap > 0 ? `${Math.round(overlap)}px` : '0px');
    };
    window.addEventListener('scroll', placeCta, { passive: true });
    window.addEventListener('resize', placeCta);
    placeCta();
  }

  // ── 13. Google-Karte erst nach Klick laden (anfahrt.html, Datenschutz) ──
  // Vorher wird nichts von Google geladen. Erst der Klick auf "Karte anzeigen"
  // setzt die Karte ein.
  document.querySelectorAll('.map-consent[data-map-src]').forEach(box => {
    const btn = box.querySelector('[data-map-load]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = box.dataset.mapSrc;
      frame.title = 'Standort Therapiezentrum Blumau auf Google Maps';
      frame.setAttribute('allowfullscreen', '');
      frame.referrerPolicy = 'no-referrer-when-downgrade';
      box.replaceChildren(frame);
      box.classList.add('is-loaded');
      frame.focus();
    });
  });

});
