/**
 * HYPE — script.js
 * Navbar · Menu toggle · Scroll reveal · Scroll-to-top
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     1. HAMBURGER MENU TOGGLE
     ============================================================ */
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu    = document.getElementById('nav-menu');

  menuToggle?.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.textContent = isOpen ? '✕' : '☰';
  });

  // Close menu when a link is clicked
  navMenu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '☰';
    });
  });


  /* ============================================================
     2. NAVBAR — shrink + shadow on scroll
     ============================================================ */
  const header = document.getElementById('header');

  const handleNavbarScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll(); // run once on load


  /* ============================================================
     3. SCROLL-TO-TOP BUTTON — inject + show/hide
     ============================================================ */
  const scrollBtn = document.createElement('button');
  scrollBtn.id = 'scroll-top-btn';
  scrollBtn.setAttribute('aria-label', 'Volver arriba');
  scrollBtn.textContent = '↑';
  document.body.appendChild(scrollBtn);

  const handleScrollBtn = () => {
    scrollBtn.classList.toggle('visible', window.scrollY > 400);
  };

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', handleScrollBtn, { passive: true });


  /* ============================================================
     4. SCROLL REVEAL — IntersectionObserver
     ============================================================ */

  // Elements to observe and their animation variant
  const revealConfig = [
    // Section headers
    { selector: '.section-header',  variant: 'from-bottom' },

    // Hero elements (left side)
    { selector: '#hero-badge',      variant: 'from-bottom' },
    { selector: '#hero-title',      variant: 'from-bottom' },
    { selector: '#hero-subtitle',   variant: 'from-bottom' },
    { selector: '#hero-actions',    variant: 'from-bottom' },
    { selector: '#hero-visual',     variant: 'from-right'  },

    // Product cards (staggered via CSS)
    { selector: '.product-card',    variant: 'scale-up',  stagger: true },

    // Feature cards
    { selector: '.feature-card',    variant: 'from-bottom', stagger: true },

    // Testimonial cards
    { selector: '.testimonial-card', variant: 'scale-up', stagger: true },

    // Footer sections
    { selector: '#footer-brand',    variant: 'from-left'  },
    { selector: '.footer-col',      variant: 'from-bottom', stagger: true },
  ];

  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -48px 0px',
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animate once
      }
    });
  }, observerOptions);

  revealConfig.forEach(({ selector, variant, stagger }) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.classList.add('fade-in', variant);
      if (stagger) el.classList.add('stagger-child');
      observer.observe(el);
    });
  });


  /* ============================================================
     5. ACTIVE NAV LINK — highlight current section
     ============================================================ */
  const sections   = document.querySelectorAll('main section[id]');
  const navLinks   = document.querySelectorAll('#nav-menu a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(link => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.style.color = isActive
          ? 'var(--clr-accent-2)'
          : '';
      });
    });
  }, { threshold: 0.4 });

  sections.forEach(sec => sectionObserver.observe(sec));


  /* ============================================================
     6. SMOOTH SECTION TRANSITIONS — stagger on page load
     ============================================================ */

  // Hero content appears instantly on load (no scroll needed)
  const heroEls = [
    '#hero-badge', '#hero-title', '#hero-subtitle',
    '#hero-actions', '#hero-visual'
  ];

  heroEls.forEach((sel, i) => {
    const el = document.querySelector(sel);
    if (!el) return;
    // Override the IntersectionObserver delay so hero is instant
    el.classList.remove('fade-in', 'from-bottom', 'from-right', 'scale-up');
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
    el.style.transition = `opacity 0.7s ease ${i * 100 + 100}ms,
                           transform 0.7s cubic-bezier(0.22,1,0.36,1) ${i * 100 + 100}ms`;

    // Trigger after a microtask so the initial state is painted first
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
    });
  });


  /* ============================================================
     7. PRODUCT BUTTON — cart ripple feedback
     ============================================================ */
  document.querySelectorAll('.product-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const original = this.textContent;
      this.textContent = '✓ Añadido';
      this.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
      this.style.borderColor = 'transparent';
      this.style.color = '#fff';
      setTimeout(() => {
        this.textContent = original;
        this.style.background = '';
        this.style.borderColor = '';
        this.style.color = '';
      }, 1400);
    });
  });

  /* ============================================================
     13. IMAGE SHIMMER REMOVAL — add .img-loaded when image loads
     ============================================================ */
  function bindImgLoaded(img) {
    if (!img) return;
    const done = () => img.classList.add('img-loaded');
    if (img.complete && img.naturalWidth > 0) {
      done();
    } else {
      img.addEventListener('load',  done, { once: true });
      img.addEventListener('error', done, { once: true }); // hide shimmer even on error
    }
  }

  // Static images already in HTML
  document.querySelectorAll(
    '.product-image-placeholder, #hero-image-placeholder'
  ).forEach(bindImgLoaded);

  // Watch for carousel images added dynamically
  new MutationObserver(mutations => {
    mutations.forEach(m => m.addedNodes.forEach(node => {
      if (node.nodeType !== 1) return;
      node.querySelectorAll?.('.carousel-image-placeholder').forEach(bindImgLoaded);
      if (node.classList?.contains('carousel-image-placeholder')) bindImgLoaded(node);
    }));
  }).observe(document.body, { childList: true, subtree: true });

}); // end DOMContentLoaded


/* ============================================================
   8. FEATURED CAROUSEL
   — Self-contained: injects DOM, handles state, resize, touch
   ============================================================ */
(function initCarousel() {

  const PRODUCTS = [
    { name: 'Hoodie Oversized Urban', category: 'Sudaderas',  price: '$49.99', tag: 'Nuevo', tagClass: '', img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80' },
    { name: 'Cargo Pants Street',     category: 'Pantalones', price: '$39.99', tag: '-20%',  tagClass: 'product-tag--sale', img: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80' },
    { name: 'Tee Gráfica Acid',       category: 'Camisetas',  price: '$24.99', tag: 'Nuevo', tagClass: '', img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80' },
    { name: 'Bomber Jacket Retro',    category: 'Chaquetas',  price: '$69.99', tag: '',      tagClass: '', img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80' },
    { name: 'Joggers Essential',      category: 'Pantalones', price: '$34.99', tag: 'Top',   tagClass: '', img: 'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=600&q=80' },
    { name: 'Cap Snapback Logo',      category: 'Accesorios', price: '$19.99', tag: 'Nuevo', tagClass: '', img: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80' },
  ];

  const AUTOPLAY_MS = 3800;

  /* ── Build section ── */
  const section = document.createElement('section');
  section.id = 'featured-carousel';
  section.setAttribute('aria-labelledby', 'carousel-title');
  section.innerHTML = `
    <div class="section-header">
      <span class="section-badge">Destacados</span>
      <h2 id="carousel-title">Tendencias de la semana</h2>
      <p class="section-subtitle">Los looks más deseados ahora mismo.</p>
    </div>
    <div class="carousel-container">
      <button class="carousel-btn carousel-btn--prev" aria-label="Slide anterior">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
      </button>
      <div class="carousel-viewport" tabindex="0">
        <ul class="carousel-track" role="list"></ul>
      </div>
      <button class="carousel-btn carousel-btn--next" aria-label="Siguiente slide">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
    </div>
    <div class="carousel-dots" role="tablist" aria-label="Navegación de slides"></div>
  `;

  const productsSection = document.getElementById('products');
  if (!productsSection) return;
  productsSection.parentNode.insertBefore(section, productsSection);

  const track    = section.querySelector('.carousel-track');
  const viewport = section.querySelector('.carousel-viewport');
  const dotsEl   = section.querySelector('.carousel-dots');
  const prevBtn  = section.querySelector('.carousel-btn--prev');
  const nextBtn  = section.querySelector('.carousel-btn--next');

  /* ── Build slides ── */
  PRODUCTS.forEach((p) => {
    const li = document.createElement('li');
    li.className = 'carousel-slide';
    li.setAttribute('role', 'tabpanel');
    li.innerHTML = `
      <div class="carousel-card">
        <div class="carousel-image-wrap">
          <img class="carousel-image-placeholder" src="${p.img}" alt="${p.name}" loading="lazy">
          ${p.tag ? `<span class="product-tag ${p.tagClass}">${p.tag}</span>` : ''}
        </div>
        <div class="product-info">
          <h3 class="product-name">${p.name}</h3>
          <p class="product-category">${p.category}</p>
          <div class="product-footer">
            <span class="product-price">${p.price}</span>
            <button class="product-btn" aria-label="Añadir ${p.name} al carrito">Añadir</button>
          </div>
        </div>
      </div>
    `;
    track.appendChild(li);
  });

  /* ── Build dots ── */
  PRODUCTS.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => { goTo(i); restartAutoplay(); });
    dotsEl.appendChild(dot);
  });

  /* ── State ── */
  let current      = 0;
  let autoplayTimer = null;

  const getSlidesVisible = () =>
    window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1;

  const getMax = () => Math.max(0, PRODUCTS.length - getSlidesVisible());

  function setSlideWidths() {
    const w = viewport.offsetWidth / getSlidesVisible();
    track.querySelectorAll('.carousel-slide').forEach(s => { s.style.width = w + 'px'; });
  }

  function render(animated = true) {
    const slideW = viewport.offsetWidth / getSlidesVisible();
    track.style.transition = animated
      ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none';
    track.style.transform = `translateX(${-current * slideW}px)`;

    // Dots
    dotsEl.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-selected', String(i === current));
    });

    // Buttons — loop enabled, just update visual state
    prevBtn.classList.toggle('carousel-btn--edge', current === 0);
    nextBtn.classList.toggle('carousel-btn--edge', current >= getMax());
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, getMax()));
    render(true);
  }

  const next = () => goTo(current >= getMax() ? 0 : current + 1);
  const prev = () => goTo(current <= 0 ? getMax() : current - 1);

  /* ── Autoplay ── */
  const startAutoplay  = () => { autoplayTimer = setInterval(next, AUTOPLAY_MS); };
  const stopAutoplay   = () => clearInterval(autoplayTimer);
  const restartAutoplay = () => { stopAutoplay(); startAutoplay(); };

  viewport.addEventListener('mouseenter', stopAutoplay);
  viewport.addEventListener('mouseleave', startAutoplay);
  viewport.addEventListener('focusin',    stopAutoplay);
  viewport.addEventListener('focusout',   startAutoplay);

  /* ── Buttons ── */
  prevBtn.addEventListener('click', () => { prev(); restartAutoplay(); });
  nextBtn.addEventListener('click', () => { next(); restartAutoplay(); });

  /* ── Keyboard ── */
  viewport.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { prev(); restartAutoplay(); }
    if (e.key === 'ArrowRight') { next(); restartAutoplay(); }
  });

  /* ── Touch / Swipe ── */
  let touchX = 0;
  viewport.addEventListener('touchstart', e => {
    touchX = e.changedTouches[0].clientX;
    stopAutoplay();
  }, { passive: true });

  viewport.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
    startAutoplay();
  }, { passive: true });

  /* ── Resize ── */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      current = Math.min(current, getMax());
      setSlideWidths();
      render(false);
    }, 150);
  });

  /* ── Cart feedback (event delegation) ── */
  track.addEventListener('click', e => {
    const btn = e.target.closest('.product-btn');
    if (!btn) return;
    const orig = btn.textContent;
    btn.textContent = '✓ Añadido';
    btn.style.cssText = 'background:linear-gradient(135deg,#22c55e,#16a34a);border-color:transparent;color:#fff';
    setTimeout(() => { btn.textContent = orig; btn.style.cssText = ''; }, 1400);
  });

  /* ── Scroll reveal on section header ── */
  const hdr = section.querySelector('.section-header');
  if (hdr) {
    hdr.classList.add('fade-in', 'from-bottom');
    new IntersectionObserver((entries, obs) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.1 }).observe(hdr);
  }

  /* ── Init ── */
  setSlideWidths();
  render(false);
  startAutoplay();

})();


/* ============================================================
   9. HERO PARALLAX — depth on scroll
   ============================================================ */
(function initParallax() {
  const hero        = document.getElementById('hero');
  const heroContent = document.getElementById('hero-content');
  const heroVisual  = document.getElementById('hero-visual');
  if (!hero) return;

  let ticking = false;

  function update() {
    const y  = window.scrollY;
    const h  = hero.offsetHeight;
    const pct = Math.min(1, y / h);

    // Content floats up gently and fades
    if (heroContent) {
      heroContent.style.transform = `translateY(${y * 0.22}px)`;
      heroContent.style.opacity   = String(Math.max(0, 1 - pct * 1.4));
    }
    // Visual moves slightly slower → depth layer
    if (heroVisual) {
      heroVisual.style.transform = `translateY(${y * 0.12}px)`;
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
})();


/* ============================================================
   10. 3D CARD TILT — perspective on mouse-move
   ============================================================ */
(function initCardTilt() {
  const TILT = 9; // max degrees

  // Include dynamically-injected carousel cards too
  const selector = '.product-card, .feature-card, .testimonial-card, .carousel-card';

  function attach(card) {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const x  = e.clientX - r.left;
      const y  = e.clientY - r.top;
      const cx = r.width  / 2;
      const cy = r.height / 2;
      const rX = ((y - cy) / cy) * -TILT;
      const rY = ((x - cx) / cx) *  TILT;

      card.style.transition = 'transform 0.05s ease, box-shadow 0.25s ease, border-color 0.25s ease';
      card.style.transform  =
        `perspective(900px) rotateX(${rX}deg) rotateY(${rY}deg) translateY(-6px) scale(1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1), box-shadow 0.25s ease, border-color 0.25s ease';
      card.style.transform  = '';
    });
  }

  document.querySelectorAll(selector).forEach(attach);

  // Also observe future carousel cards added after script load
  new MutationObserver(mutations => {
    mutations.forEach(m => m.addedNodes.forEach(node => {
      if (node.nodeType !== 1) return;
      node.querySelectorAll?.(selector)?.forEach(attach);
      if (node.matches?.(selector)) attach(node);
    }));
  }).observe(document.body, { childList: true, subtree: true });
})();


/* ============================================================
   11. SCROLL PROGRESS BAR
   ============================================================ */
(function initProgressBar() {
  const bar = document.createElement('div');
  bar.id = 'progress-bar';
  document.body.prepend(bar);

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = Math.min(100, (window.scrollY / max) * 100) + '%';
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
})();


/* ============================================================
   12. CURSOR GLOW — desktop only
   ============================================================ */
(function initCursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const glow = document.createElement('div');
  glow.id = 'cursor-glow';
  document.body.appendChild(glow);

  let mx = 0, my = 0, gx = 0, gy = 0;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  (function loop() {
    gx += (mx - gx) * 0.07;
    gy += (my - gy) * 0.07;
    glow.style.transform = `translate(${gx}px, ${gy}px)`;
    requestAnimationFrame(loop);
  })();

  const expand   = () => glow.classList.add('expanded');
  const contract = () => glow.classList.remove('expanded');

  document.addEventListener('mouseover', e => {
    if (e.target.closest('a, button, .product-card, .feature-card, .testimonial-card, .carousel-card')) expand();
    else contract();
  });
})();




/* ============================================================
   14. GSAP + ScrollTrigger — premium animations
   ============================================================ */
(function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  /* ── 1. Disown IO fade-in classes on GSAP-controlled elements
          so CSS transitions don't fight GSAP inline styles        ── */
  const handoff = [
    '.section-header', '.product-card', '.feature-card',
    '.testimonial-card', '#footer-brand', '.footer-col'
  ].join(',');

  document.querySelectorAll(handoff).forEach(el => {
    el.classList.remove('fade-in','from-bottom','from-left','from-right','scale-up','stagger-child','visible');
    el.style.removeProperty('opacity');
    el.style.removeProperty('transform');
    el.style.removeProperty('transition');
    el.style.removeProperty('transition-delay');
  });

  /* ── 2. Hero entrance timeline ── */
  // Clear any inline styles set by the old manual entrance (module 6)
  gsap.set(['#hero-badge','#hero-title','#hero-subtitle','#hero-actions','#hero-visual'],
    { clearProps: 'opacity,transform,transition' });

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .fromTo('#hero-badge',    { autoAlpha: 0, y: 18, scale: 0.88 },
                              { autoAlpha: 1, y: 0,  scale: 1, duration: 0.65 }, 0.25)
    .fromTo('#hero-title',    { autoAlpha: 0, y: 42 },
                              { autoAlpha: 1, y: 0,  duration: 0.95 }, 0.45)
    .fromTo('#hero-subtitle', { autoAlpha: 0, y: 24 },
                              { autoAlpha: 1, y: 0,  duration: 0.75 }, 0.72)
    .fromTo('#hero-actions',  { autoAlpha: 0, y: 18 },
                              { autoAlpha: 1, y: 0,  duration: 0.65 }, 0.92)
    .fromTo('#hero-visual',   { autoAlpha: 0, x: 44 },
                              { autoAlpha: 1, x: 0,  duration: 1.05 }, 0.52);

  /* ── 3. Section header — clip-path + stagger reveal ── */
  document.querySelectorAll('.section-header').forEach(hdr => {
    const badge = hdr.querySelector('.section-badge');
    const h2    = hdr.querySelector('h2');
    const sub   = hdr.querySelector('.section-subtitle');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: hdr,
        start: 'top 88%',
        toggleActions: 'play none none none',
      }
    });

    if (badge) tl.fromTo(badge,
      { autoAlpha: 0, y: 14, scale: 0.85 },
      { autoAlpha: 1, y: 0,  scale: 1, duration: 0.5, ease: 'back.out(2)' }, 0);

    if (h2) tl.fromTo(h2,
      { autoAlpha: 0, y: 36, clipPath: 'inset(0 0 100% 0)' },
      { autoAlpha: 1, y: 0,  clipPath: 'inset(0 0 0% 0)', duration: 0.85, ease: 'power3.out' }, 0.18);

    if (sub) tl.fromTo(sub,
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0,  duration: 0.65, ease: 'power2.out' }, 0.45);
  });

  /* ── 4. Product cards — stagger from below ── */
  gsap.fromTo('.product-card',
    { autoAlpha: 0, y: 52, scale: 0.94 },
    {
      autoAlpha: 1, y: 0, scale: 1,
      duration: 0.7, ease: 'power2.out', stagger: 0.1,
      scrollTrigger: { trigger: '#products-grid', start: 'top 82%', toggleActions: 'play none none none' }
    }
  );

  /* ── 5. Feature cards — stagger with slight x offset ── */
  gsap.fromTo('.feature-card',
    { autoAlpha: 0, y: 40, x: -16 },
    {
      autoAlpha: 1, y: 0, x: 0,
      duration: 0.65, ease: 'power2.out', stagger: 0.1,
      scrollTrigger: { trigger: '#features-grid', start: 'top 82%', toggleActions: 'play none none none' }
    }
  );

  /* ── 6. Testimonial cards — elastic pop ── */
  gsap.fromTo('.testimonial-card',
    { autoAlpha: 0, y: 50, scale: 0.90 },
    {
      autoAlpha: 1, y: 0, scale: 1,
      duration: 0.75, ease: 'back.out(1.5)', stagger: 0.14,
      scrollTrigger: { trigger: '#testimonials-grid', start: 'top 82%', toggleActions: 'play none none none' }
    }
  );

  /* ── 7. Carousel slides — after dynamic injection ── */
  setTimeout(() => {
    const track = document.querySelector('.carousel-track');
    if (!track) return;
    gsap.fromTo('.carousel-slide',
      { autoAlpha: 0, y: 32 },
      {
        autoAlpha: 1, y: 0,
        duration: 0.6, ease: 'power2.out', stagger: 0.08,
        scrollTrigger: { trigger: track, start: 'top 88%', toggleActions: 'play none none none' }
      }
    );
  }, 150);

  /* ── 8. Footer reveal ── */
  gsap.timeline({
    scrollTrigger: { trigger: '#footer', start: 'top 88%', toggleActions: 'play none none none' }
  })
    .fromTo('#footer-brand', { autoAlpha: 0, x: -28 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: 'power2.out' }, 0)
    .fromTo('.footer-col',   { autoAlpha: 0, y: 22  }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.1 }, 0.22);

  /* ── 9. Scrub parallax — features section background drift ── */
  gsap.to('#features', {
    backgroundPositionY: '30%',
    ease: 'none',
    scrollTrigger: { trigger: '#features', start: 'top bottom', end: 'bottom top', scrub: 1.5 }
  });

  /* ── 10. Products grid — subtle upward scrub ── */
  gsap.to('#products-grid', {
    y: -24,
    ease: 'none',
    scrollTrigger: { trigger: '#products', start: 'top bottom', end: 'bottom top', scrub: 1.2 }
  });

  /* ── 11. Navbar progress tint on scroll ── */
  ScrollTrigger.create({
    start: 'top top',
    end: 'max',
    onUpdate: self => {
      const p = self.progress;
      document.getElementById('header')?.style.setProperty('--scroll-progress', p.toFixed(3));
    }
  });

  /* ── Refresh after dynamic content settles ── */
  setTimeout(() => ScrollTrigger.refresh(), 600);

})();


/* ============================================================
   15. PERFORMANCE OPTIMIZER
   — Runs last, after all modules are registered
   ============================================================ */
(function optimizePerformance() {

  /* ── 1. Respect prefers-reduced-motion ── */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    // Remove cursor glow entirely
    document.getElementById('cursor-glow')?.remove();

    // Stop all shimmer animations
    document.querySelectorAll(
      '.product-image-placeholder, #hero-image-placeholder, .carousel-image-placeholder'
    ).forEach(el => { el.style.animation = 'none'; });

    // GSAP: play at instant speed
    if (typeof gsap !== 'undefined') {
      gsap.globalTimeline.timeScale(20);
    }

    // Kill parallax inline transforms
    ['#hero-content', '#hero-visual'].forEach(sel => {
      const el = document.querySelector(sel);
      if (el) { el.style.transform = ''; el.style.opacity = ''; }
    });
  }

  /* ── 2. ScrollTrigger mobile tuning ── */
  if (typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.config({
      limitCallbacks:      true,   // batch DOM reads
      ignoreMobileResize:  true,   // ignore 300ms resize on mobile address-bar hide
      syncInterval:        40,     // 25fps sync (default 100ms)
    });
  }

  /* ── 3. Low-end device detection ── */
  const cores  = navigator.hardwareConcurrency ?? 8;
  const memory = navigator.deviceMemory ?? 8;          // GB, Chrome only
  const isLowEnd = cores <= 2 || memory <= 2;

  if (isLowEnd) {
    document.getElementById('cursor-glow')?.remove();
    // Disable Three.js anti-aliasing is already handled at init,
    // but we can reduce pixel ratio further
    document.querySelectorAll(
      '.product-image-placeholder, .carousel-image-placeholder'
    ).forEach(el => { el.style.animation = 'none'; });
  }

  /* ── 4. Release will-change on cards after transitions ── */
  // will-change: transform is set in CSS for cards.
  // We release it after the first transitionend to free GPU memory.
  let wilChangeReleased = false;
  document.addEventListener('transitionend', () => {
    if (wilChangeReleased) return;
    wilChangeReleased = true;
    document.querySelectorAll(
      '.product-card, .feature-card, .testimonial-card, .carousel-card'
    ).forEach(el => { el.style.willChange = 'auto'; });
  }, { passive: true, once: true });

  /* ── 5. hero-settled — release GPU layers after GSAP entrance ── */
  // GSAP hero timeline lasts ~2s. Add class after it completes.
  setTimeout(() => {
    document.documentElement.classList.add('hero-settled');
  }, 2200);

  /* ── 6. Lazy-load any real <img> elements added later ── */
  new MutationObserver(mutations => {
    mutations.forEach(m => m.addedNodes.forEach(node => {
      if (node.nodeType !== 1) return;
      node.querySelectorAll?.('img:not([loading])').forEach(img => {
        img.loading = 'lazy';
        img.decoding = 'async';
      });
    }));
  }).observe(document.body, { childList: true, subtree: true });

  /* ── 7. Final ScrollTrigger refresh after everything settles ── */
  if (typeof ScrollTrigger !== 'undefined') {
    setTimeout(() => ScrollTrigger.refresh(true), 1000);
  }

})();
