  // ============ Mobile menu ============
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const hamburgerIcon = document.getElementById('hamburger-icon');
  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileMenu.setAttribute('aria-hidden', !isOpen);
    hamburgerIcon.querySelector('use').setAttribute('href', isOpen ? '#i-close' : '#i-menu');
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburgerIcon.querySelector('use').setAttribute('href', '#i-menu');
  }));

  // ============ Navbar hide on scroll down ============
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const cur = window.scrollY;
    if (cur > 120 && cur > lastScroll) {
      navbar.classList.add('is-hidden');
    } else {
      navbar.classList.remove('is-hidden');
    }
    lastScroll = cur;
  }, { passive: true });

  // ============ Reveal on scroll ============
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // ============ Beskonačni slider (Usluge + Galerija) ============
  function initInfiniteSlider(opts) {
    const viewport = document.querySelector(opts.viewport);
    const track = document.querySelector(opts.track);
    const prevBtn = document.querySelector(opts.prev);
    const nextBtn = document.querySelector(opts.next);
    const dotsWrap = document.querySelector(opts.dots);
    if (!viewport || !track || !prevBtn || !nextBtn || !dotsWrap) return;

    const originals = Array.from(track.children);
    const total = originals.length;
    const GAP = opts.gap;
    const getPerView = opts.getPerView;
    const minWidth = opts.minWidth || 0;
    let perView = getPerView();
    let index = perView;
    let cardW = 0;
    let animating = false;
    let active = false;

    function isEnabled() {
      return window.innerWidth >= minWidth;
    }

    const dots = originals.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot';
      dot.setAttribute('aria-label', 'Prikaži stavku ' + (i + 1) + ' od ' + total);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
      return dot;
    });

    function cloneCard(card) {
      const clone = card.cloneNode(true);
      clone.classList.add('is-clone');
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('a').forEach(a => a.setAttribute('tabindex', '-1'));
      return clone;
    }

    function teardown() {
      // < minWidth: bez klonova, transforma i inline širina (statični CSS prikaz)
      track.style.transition = 'none';
      track.style.transform = '';
      originals.forEach(el => { el.style.width = ''; });
      active = false;
    }

    function build() {
      track.querySelectorAll('.is-clone').forEach(c => c.remove());
      if (!isEnabled()) { teardown(); return; }
      active = true;
      perView = getPerView();
      originals.slice(-perView).reverse().forEach(card => track.insertBefore(cloneCard(card), track.firstChild));
      originals.slice(0, perView).forEach(card => track.appendChild(cloneCard(card)));
      index = perView;
      layout();
    }

    function layout() {
      cardW = (viewport.clientWidth - (perView - 1) * GAP) / perView;
      Array.from(track.children).forEach(el => { el.style.width = cardW + 'px'; });
      setPos(false);
      updateDots();
    }

    function setPos(animate) {
      track.style.transition = animate ? 'transform 0.5s ease' : 'none';
      track.style.transform = 'translateX(' + (-index * (cardW + GAP)) + 'px)';
      if (!animate) void track.offsetWidth; // force reflow da iduća tranzicija krene iz ove pozicije
    }

    function current() {
      return ((index - perView) % total + total) % total;
    }

    function updateDots() {
      dots.forEach((dot, i) => dot.classList.toggle('active', i === current()));
    }

    let fallbackTimer;

    function afterMove() {
      animating = false;
      if (index >= total + perView) { index -= total; setPos(false); }
      else if (index < perView) { index += total; setPos(false); }
    }

    function startMove() {
      animating = true;
      setPos(true);
      updateDots();
      // fallback ako transitionend izostane (npr. skriveni tab)
      clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(afterMove, 650);
    }

    function move(delta) {
      if (!active || animating) return;
      index += delta;
      startMove();
    }

    function goTo(i) {
      if (!active || animating || i === current()) return;
      index += i - current();
      startMove();
    }

    track.addEventListener('transitionend', e => {
      if (e.target !== track || e.propertyName !== 'transform') return;
      clearTimeout(fallbackTimer);
      afterMove();
    });

    prevBtn.addEventListener('click', () => move(-1));
    nextBtn.addEventListener('click', () => move(1));

    // swipe (mobitel)
    let touchX = null, touchY = null;
    viewport.addEventListener('touchstart', e => {
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });
    viewport.addEventListener('touchend', e => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      const dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      touchX = null;
    }, { passive: true });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        animating = false;
        const enabled = isEnabled();
        if (enabled !== active || (enabled && getPerView() !== perView)) build();
        else if (enabled) layout();
      }, 150);
    });

    build();
  }

  initInfiniteSlider({
    viewport: '.services-viewport',
    track: '#services-track',
    prev: '#services-prev',
    next: '#services-next',
    dots: '#services-dots',
    gap: 16,
    getPerView: () => window.innerWidth > 1024 ? 3 : (window.innerWidth >= 768 ? 2 : 1)
  });

  // ============ Cjenik: tabovi (desktop) / accordion (mobitel) ============
  (function () {
    const tabs = Array.from(document.querySelectorAll('.cjenik-tab'));
    const panels = Array.from(document.querySelectorAll('.cjenik-panel'));
    if (!tabs.length || tabs.length !== panels.length) return;
    let lastOpen = 0;

    function setOpen(i) {
      tabs.forEach((tab, j) => {
        tab.classList.toggle('is-active', j === i);
        tab.setAttribute('aria-selected', j === i ? 'true' : 'false');
        tab.setAttribute('tabindex', j === i ? '0' : '-1');
      });
      panels.forEach((panel, j) => {
        panel.classList.toggle('is-open', j === i);
        panel.querySelector('.cjenik-acc').setAttribute('aria-expanded', j === i ? 'true' : 'false');
      });
      if (i >= 0) lastOpen = i;
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => setOpen(i));
      tab.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        setOpen(next);
        tabs[next].focus();
      });
    });

    // accordion (mobitel): single-open, ponovni dodir zatvara
    panels.forEach((panel, i) => {
      panel.querySelector('.cjenik-acc').addEventListener('click', () => {
        setOpen(panel.classList.contains('is-open') ? -1 : i);
      });
    });

    // na desktopu uvijek mora biti vidljiv jedan panel
    let cjenikResize;
    window.addEventListener('resize', () => {
      clearTimeout(cjenikResize);
      cjenikResize = setTimeout(() => {
        if (window.innerWidth > 768 && !panels.some(p => p.classList.contains('is-open'))) setOpen(lastOpen);
      }, 150);
    });

    // desktop: prvi tab aktivan; mobitel: sve kategorije zatvorene
    setOpen(window.innerWidth > 768 ? 0 : -1);
  })();
