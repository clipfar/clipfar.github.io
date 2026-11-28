(() => {
  // Don't run inside someone else's frame (clickjacking guard; GitHub Pages can't send headers)
  if (window.top !== window.self) { try { window.top.location = window.self.location; } catch { document.documentElement.style.display = 'none'; } return; }
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header state
  const top = document.querySelector('.top');
  const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Scroll reveal (staggered within each parent)
  const items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const groups = new Map();
    items.forEach(el => {
      const p = el.parentElement;
      const i = groups.get(p) || 0;
      el.style.setProperty('--d', (Math.min(i, 5) * 0.08) + 's');
      groups.set(p, i + 1);
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(el => io.observe(el));
  }

  // YouTube Shorts: click-to-load (keeps the page light)
  document.querySelectorAll('.yt').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const f = document.createElement('iframe');
      f.className = 'yt-frame';
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
      f.title = btn.getAttribute('aria-label').replace('Play Short: ', '');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      btn.closest('.phone-frame').classList.add('playing');
      btn.replaceWith(f);
    });
  });

  // Contact buttons: every one is a plain link to #contact (the form itself), so the
  // browser's own anchor scroll takes the visitor there, even without JS. JS only
  // pre-selects the plan and puts the cursor in the first field.
  const form = document.getElementById('contact');
  const planSel = document.getElementById('f-plan');
  const firstField = document.getElementById('f-name');
  const prepForm = plan => {
    if (!form) return;
    if (plan && planSel) {
      const opt = [...planSel.options].find(o => o.value === plan || o.text === plan);
      if (opt) planSel.value = opt.value;
    }
    form.closest('.reveal')?.classList.add('in');
    // focus after the browser's own jump to #contact (which would otherwise take focus back)
    setTimeout(() => firstField?.focus({ preventScroll: true }), 50);
  };
  document.querySelectorAll('[data-contact]').forEach(el => {
    el.addEventListener('click', () => prepForm(el.dataset.plan));
  });
  if (location.hash === '#contact') {                 // arriving from another page
    prepForm(null);
    // Keep the form in view while fonts, images and the 3D hero settle, unless the visitor scrolls.
    let userMoved = false;
    const stop = () => { userMoved = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => window.addEventListener(t, stop, { once: true, passive: true }));
    const pin = () => {
      if (userMoved) return;
      const top = form.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.4) form.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
    const ro = new ResizeObserver(pin);
    ro.observe(document.body);
    window.addEventListener('load', () => { pin(); firstField?.focus({ preventScroll: true }); }, { once: true });
    document.fonts?.ready.then(pin);
    setTimeout(() => ro.disconnect(), 4000);
  }

  // Hero: 3D scene, or static art if reduced motion / no WebGL
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.hero-canvas');
  const hasGL = (() => {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
    catch { return false; }
  })();
  if (reduce || !hasGL) { hero.classList.add('static'); return; }
  import('./hero.bundle.js')
    .then(m => m.initHero({ hero, canvas, stage: hero.querySelector('.hero-stage') }))
    .catch(err => { console.warn('3D hero unavailable', err); hero.classList.add('static'); });
})();
