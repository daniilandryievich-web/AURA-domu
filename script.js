/* ============================================================
   AURA DOMU – script.js
   Shared JS for all pages + page-specific logic
   ============================================================ */

/* ============================================================
   AURA DOMU – script.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── NAVBAR SCROLL ──────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  // ── BURGER MENU ────────────────────────────────────────────
  const burger = document.getElementById('navBurger');
  const navMenu = document.getElementById('navMenu');
  if (burger && navMenu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      navMenu.classList.toggle('open');
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!burger.contains(e.target) && !navMenu.contains(e.target)) {
        burger.classList.remove('open');
        navMenu.classList.remove('open');
      }
    });
  }

  // ── DROPDOWN ON MOBILE (tap to open) ───────────────────────
  document.querySelectorAll('.nav-dropdown > .nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 800) {
        e.preventDefault();
        link.closest('.nav-dropdown').classList.toggle('open');
      }
    });
  });

  // ── HERO SLIDER ────────────────────────────────────────────
  const slides = document.querySelectorAll('.slide');
  const dots   = document.querySelectorAll('.dot');
  let current  = 0;
  let sliderTimer;

  function goToSlide(n) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    // reset animations
    slides[current].querySelectorAll('.slide-subtitle, .slide-title, .btn-gold').forEach(el => {
      el.style.animation = 'none';
      el.offsetHeight; // reflow
      el.style.animation = '';
    });
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startTimer() {
    clearInterval(sliderTimer);
    sliderTimer = setInterval(() => goToSlide(current + 1), 5500);
  }

  if (slides.length) {
    startTimer();
    document.getElementById('sliderNext')?.addEventListener('click', () => { goToSlide(current + 1); startTimer(); });
    document.getElementById('sliderPrev')?.addEventListener('click', () => { goToSlide(current - 1); startTimer(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { goToSlide(i); startTimer(); }));
    // Swipe support
    let touchStartX = 0;
    const hero = document.getElementById('hero');
    if (hero) {
      hero.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
      hero.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) { goToSlide(dx < 0 ? current + 1 : current - 1); startTimer(); }
      });
    }
  }

  // ── STATS COUNTER ──────────────────────────────────────────
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = +el.dataset.target;
      const duration = 1800;
      const step = target / (duration / 16);
      let val = 0;
      const tick = () => {
        val = Math.min(val + step, target);
        el.textContent = Math.floor(val) + (el.dataset.suffix || '');
        if (val < target) requestAnimationFrame(tick);
      };
      tick();
      countObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  statNumbers.forEach(el => countObserver.observe(el));

  // ── FADE-IN ON SCROLL ──────────────────────────────────────
  const fadeEls = document.querySelectorAll('.listing-card, .testimonial-card, .gallery-item, .team-card, .stat-item, .section-header, .video-text, .video-frame-wrap, .contact-detail-item');
  fadeEls.forEach(el => el.classList.add('fade-in'));
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  fadeEls.forEach(el => fadeObserver.observe(el));

  // ── GALLERY LIGHTBOX ───────────────────────────────────────
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox     = document.getElementById('lightbox');
  const lbImg        = document.getElementById('lightboxImg');
  const lbCaption    = document.getElementById('lightboxCaption');
  let lbIndex = 0;

  function openLightbox(index) {
    lbIndex = index;
    const item = galleryItems[index];
    lbImg.src = item.dataset.src || item.querySelector('img').src;
    lbCaption.textContent = item.dataset.caption || '';
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lbImg.src = '';
  }
  function lbNavigate(dir) {
    lbIndex = (lbIndex + dir + galleryItems.length) % galleryItems.length;
    const item = galleryItems[lbIndex];
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src = item.dataset.src || item.querySelector('img').src;
      lbCaption.textContent = item.dataset.caption || '';
      lbImg.style.opacity = '1';
    }, 180);
  }

  galleryItems.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
  document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
  document.getElementById('lightboxBackdrop')?.addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev')?.addEventListener('click', () => lbNavigate(-1));
  document.getElementById('lightboxNext')?.addEventListener('click', () => lbNavigate(1));
  document.addEventListener('keydown', e => {
    if (!lightbox?.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft')  lbNavigate(-1);
    if (e.key === 'ArrowRight') lbNavigate(1);
  });

  // ── HIGH CONTRAST TOGGLE ───────────────────────────────────
  const contrastBtn = document.getElementById('contrastToggle');
  const HC_KEY = 'auraDomu_highContrast';
  if (localStorage.getItem(HC_KEY) === '1') document.body.classList.add('high-contrast');
  contrastBtn?.addEventListener('click', () => {
    document.body.classList.toggle('high-contrast');
    localStorage.setItem(HC_KEY, document.body.classList.contains('high-contrast') ? '1' : '0');
  });

  // ── CONTACT FORM VALIDATION ────────────────────────────────
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      const fields = contactForm.querySelectorAll('[data-required]');
      fields.forEach(field => {
        const group = field.closest('.form-group');
        const val = field.value.trim();
        let ok = val.length > 0;
        if (field.type === 'email') ok = ok && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        if (field.name === 'phone' && val) ok = /^[\d\s\+\-\(\)]{7,}$/.test(val);
        group.classList.toggle('error', !ok);
        if (!ok) valid = false;
      });
      if (valid) {
        contactForm.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));
        const success = document.getElementById('formSuccess');
        if (success) { success.style.display = 'block'; }
        contactForm.reset();
        setTimeout(() => { if (success) success.style.display = 'none'; }, 5000);
      }
    });
    // Live validation clear
    contactForm.querySelectorAll('input, textarea, select').forEach(el => {
      el.addEventListener('input', () => el.closest('.form-group')?.classList.remove('error'));
    });
  }

  // ── PROPERTY GALLERY THUMBS ────────────────────────────────
  const mainImg = document.getElementById('propertyMainImg');
  const thumbs  = document.querySelectorAll('.property-gallery-thumbs img');
  if (mainImg && thumbs.length) {
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        mainImg.src = thumb.dataset.full || thumb.src;
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });
  }

  // ── LISTINGS FILTER CHIPS ──────────────────────────────────
  const filterChips = document.querySelectorAll('.filter-chip');
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      // simple show/hide by type
      const type = chip.dataset.filter;
      document.querySelectorAll('.listing-card[data-type]').forEach(card => {
        card.style.display = (!type || type === 'all' || card.dataset.type === type) ? '' : 'none';
      });
    });
  });

  // ── SMOOTH ACTIVE NAV LINK ─────────────────────────────────
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.split('?')[0] === currentPage) link.classList.add('active');
    else link.classList.remove('active');
  });

});

// ── GALERIA page ──────────────────────────────────────────
// Gallery filter for galeria page
  document.querySelectorAll('.gallery-filters .filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.gallery-filters .filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter;
      document.querySelectorAll('#galleryGrid .gallery-item').forEach(item => {
        item.style.display = (filter === 'all' || item.dataset.filter === filter) ? '' : 'none';
      });
    });
  });

// ── SZCZEGOLY page ────────────────────────────────────────
// ── Panel switching ─────────────────────────────────────────
function showPanel(n) {
  // Hide all panels + empty state
  document.getElementById('emptyState').style.display = 'none';
  document.querySelectorAll('.prop-panel').forEach(p => {
    p.style.display = 'none';
    p.classList.remove('visible');
  });
  // Show selected
  const panel = document.getElementById('panel' + n);
  if (panel) {
    panel.style.display = 'block';
    // Force reflow for animation
    panel.offsetHeight;
    panel.classList.add('visible');
    // Scroll detail area to top on mobile
    if (window.innerWidth <= 900) {
      panel.scrollIntoView({behavior:'smooth', block:'start'});
    } else {
      document.querySelector('.detail-area').scrollTop = 0;
      window.scrollTo({top: document.querySelector('.szczegoly-layout').offsetTop - 80, behavior:'smooth'});
    }
  }
  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  const navItem = document.querySelector('.nav-item[data-target="' + n + '"]');
  if (navItem) {
    navItem.classList.add('active');
    // Scroll nav item into view
    navItem.scrollIntoView({behavior:'smooth', block:'nearest'});
  }
  // Update URL hash (bookmarkable)
  history.replaceState(null, '', '#oferta-' + n);
}

// ── Thumbnail switching per panel ──────────────────────────
document.querySelectorAll('.prop-thumbs').forEach(thumbRow => {
  const panelId = thumbRow.dataset.panel;
  const mainImg = document.getElementById('mainImg' + panelId);
  thumbRow.querySelectorAll('img').forEach(thumb => {
    thumb.addEventListener('click', () => {
      mainImg.style.opacity = '0';
      setTimeout(() => {
        mainImg.src = thumb.dataset.full || thumb.src;
        mainImg.style.opacity = '1';
      }, 200);
      thumbRow.querySelectorAll('img').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
    });
  });
});

// ── Auto-open from URL hash or query param ─────────────────
(function() {
  const hash = window.location.hash;  // #oferta-3
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || (hash.match(/oferta-(\d+)/) || [])[1];
  if (id) {
    showPanel(parseInt(id));
  } else {
    // Auto-open first property by default
    showPanel(1);
  }
})();


// ── INQUIRY FORMS (Zapytaj o ofertę) on Szczegóły page ────────────────────
document.querySelectorAll('.inquiry-submit').forEach(btn => {
  btn.addEventListener('click', function() {
    const card = btn.closest('.sidebar-card');
    const name = card.querySelector('.inquiry-name');
    const email = card.querySelector('.inquiry-email');
    const msg = card.querySelector('.inquiry-msg');
    const success = card.querySelector('.inquiry-success');

    // Simple validation
    let valid = true;
    [name, email, msg].forEach(field => {
      if (!field) return;
      if (!field.value.trim()) {
        field.style.borderColor = '#c0392b';
        valid = false;
      } else {
        field.style.borderColor = '';
      }
    });
    if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.style.borderColor = '#c0392b';
      valid = false;
    }

    if (!valid) return;

    // Show success
    btn.disabled = true;
    btn.style.opacity = '0.6';
    if (success) success.style.display = 'block';

    // Reset form fields
    [name, email, card.querySelector('.inquiry-phone'), msg].forEach(f => {
      if (f) f.value = '';
    });

    // Re-enable after 5s
    setTimeout(() => {
      btn.disabled = false;
      btn.style.opacity = '';
      if (success) success.style.display = 'none';
    }, 5000);
  });
});
