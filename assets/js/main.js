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

  // Contact buttons are plain links to the #contact section, so they work without JS.
  const contact = document.getElementById('contact');
  const showContact = () => contact?.querySelector('.reveal')?.classList.add('in');
  document.querySelectorAll('[data-contact]').forEach(el => el.addEventListener('click', showContact));
  if (location.hash === '#contact' && contact) {      // arriving from another page
    showContact();
    // Keep the section in view while fonts and images settle, unless the visitor scrolls.
    let userMoved = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => window.addEventListener(t, () => { userMoved = true; }, { once: true, passive: true }));
    const pin = () => {
      const top = contact.getBoundingClientRect().top;
      if (!userMoved && (top < 0 || top > window.innerHeight * 0.4)) contact.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
    const ro = new ResizeObserver(pin);
    ro.observe(document.body);
    window.addEventListener('load', pin, { once: true });
    document.fonts?.ready.then(pin);
    setTimeout(() => ro.disconnect(), 4000);
  }

  // Copy email address
  const copyBtn = document.getElementById('copy-email');
  const oldCopy = text => {                           // for browsers without the clipboard API
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.className = 'copy-helper';
    document.body.append(t); t.select();
    const ok = document.execCommand('copy');
    t.remove(); return ok;
  };
  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    let ok = false;
    try { await navigator.clipboard.writeText(email); ok = true; } catch { ok = oldCopy(email); }
    copyBtn.textContent = ok ? 'Copied' : email;
    if (ok) setTimeout(() => { copyBtn.textContent = 'Copy email address'; }, 2000);
  });
})();
