(() => {
  'use strict';

  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function setupMobileNav() {
    const nav = document.querySelector('#mobile-nav');
    const summary = nav?.querySelector('summary');
    if (!summary) return;

    nav.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      nav.open = false;
      if (event.detail !== 0) return;
      const section = document.getElementById(link.hash.slice(1));
      const heading = section?.querySelector('h2') || section;
      if (!heading) return;
      if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
      requestAnimationFrame(() => heading.focus({ preventScroll: true }));
    });

    nav.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !nav.open) return;
      event.preventDefault();
      nav.open = false;
      summary.focus();
    });
  }

  function setupPagePosition() {
    const header = document.querySelector('.site-header');
    const nav = document.querySelector('.site-nav');
    const sections = Array.from(nav?.querySelectorAll('a[data-section-link][href^="#"]') || [])
      .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
      .filter(({ section }) => section);
    const progress = document.querySelector('#page-progress');
    if (!sections.length && !progress) return;

    let activeLink = null;
    let frame = 0;

    function updatePosition() {
      frame = 0;
      const offset = (header?.getBoundingClientRect().bottom || 0) + Math.min(innerHeight * .15, 120);
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      const atBottom = maxScroll > 0 && scrollY >= maxScroll - 2;
      let nextLink = null;
      let nearest = -Infinity;

      for (const { link, section } of sections) {
        const top = section.getBoundingClientRect().top;
        if (top <= (atBottom ? innerHeight : offset) && top > nearest) {
          nearest = top;
          nextLink = link;
        }
      }

      if (activeLink !== nextLink) {
        activeLink?.removeAttribute('aria-current');
        nextLink?.setAttribute('aria-current', 'location');
        activeLink = nextLink;
      }

      if (!progress) return;
      const amount = !motion.matches && maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      progress.style.setProperty('--page-progress', amount.toFixed(4));
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updatePosition);
    }

    addEventListener('scroll', scheduleUpdate, { passive: true });
    addEventListener('resize', scheduleUpdate);
    addEventListener('pageshow', scheduleUpdate);
    motion.addEventListener('change', scheduleUpdate);
    scheduleUpdate();
  }

  function setupReveal() {
    if (motion.matches || !('IntersectionObserver' in window)) return;
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -5% 0px' });

    for (const element of elements) observer.observe(element);
    document.documentElement.classList.add('reveal-ready');
    motion.addEventListener('change', () => {
      if (!motion.matches) return;
      observer.disconnect();
      document.documentElement.classList.remove('reveal-ready');
    });
  }

  function setupHeroParallax() {
    const stage = document.querySelector('.hero-stage');
    const hero = stage?.closest('.hero');
    if (!hero) return;

    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    function moveHero() {
      frame = 0;
      const bounds = hero.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = Math.max(-10, Math.min(10, (pointerX - bounds.left) / bounds.width * 20 - 10));
      const y = Math.max(-7, Math.min(7, (pointerY - bounds.top) / bounds.height * 14 - 7));
      stage.style.setProperty('--hero-pan-x', x.toFixed(2) + 'px');
      stage.style.setProperty('--hero-pan-y', y.toFixed(2) + 'px');
    }

    function resetPosition() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      stage.style.removeProperty('--hero-pan-x');
      stage.style.removeProperty('--hero-pan-y');
    }

    hero.addEventListener('pointermove', (event) => {
      if (motion.matches || !finePointer.matches || event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) frame = requestAnimationFrame(moveHero);
    }, { passive: true });
    hero.addEventListener('pointerleave', resetPosition);
    finePointer.addEventListener('change', resetPosition);
    motion.addEventListener('change', resetPosition);
  }

  setupMobileNav();
  setupPagePosition();
  setupReveal();
  setupHeroParallax();
})();
