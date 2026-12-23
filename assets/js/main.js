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

  // Samples: only one plays at a time
  const clips = [...document.querySelectorAll('.sample')];
  clips.forEach(v => v.addEventListener('play', () => clips.forEach(o => { if (o !== v) o.pause(); })));

  // Hero sample: muted loop; stays still for visitors who asked for less motion
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    if (reduce) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); heroVideo.controls = true; }
    else heroVideo.play?.().catch(() => { heroVideo.controls = true; });
  }

  // Contact buttons are plain links to #contact (the form itself), so they work without JS.
  // JS only puts the cursor in the first field.
  const form = document.getElementById('contact');
  const firstField = document.getElementById('f-name');
  const prepForm = () => {
    if (!form) return;
    form.closest('.reveal')?.classList.add('in');
    // focus after the browser's own jump to #contact (which would otherwise take focus back)
    setTimeout(() => firstField?.focus({ preventScroll: true }), 50);
  };
  document.querySelectorAll('[data-contact]').forEach(el => {
    el.addEventListener('click', () => prepForm());
  });
  if (location.hash === '#contact') {                 // arriving from another page
    prepForm();
    // Keep the form in view while fonts, and images settle, unless the visitor scrolls.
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
})();
