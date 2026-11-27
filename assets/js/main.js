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

  // Copy email
  document.querySelectorAll('.copy').forEach(b => {
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
      catch { b.textContent = 'Select it above'; }
      setTimeout(() => { b.textContent = 'Copy'; }, 2000);
    });
  });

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
