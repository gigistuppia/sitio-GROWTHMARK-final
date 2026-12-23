const root = document.querySelector('.orbit');

if (root) {
  const INTERVAL = 6000;
  const cards = [...root.querySelectorAll('.orbit-card')];
  const texts = [...root.querySelectorAll('.orbit-text')];
  const dots = [...root.querySelectorAll('.orbit-dot')];
  const stage = root.querySelector('.orbit-stage');
  const count = root.querySelector('.orbit-count b');
  const total = cards.length;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let movedAt = 0;
  let auto = true;
  let inView = false;

  const mark = (node, on) => (on ? node.setAttribute('aria-current', 'true') : node.removeAttribute('aria-current'));

  const goTo = index => {
    active = (index + total) % total;
    movedAt = performance.now();
    cards.forEach((card, i) => {
      let offset = i - active;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;
      const angle = (offset / total) * Math.PI;
      const distance = Math.abs(offset);
      card.style.setProperty('--sx', Math.sin(angle).toFixed(4));
      card.style.setProperty('--sy', (1 - Math.cos(angle)).toFixed(4));
      card.style.setProperty('--scale', 1 - distance * 0.16);
      card.style.setProperty('--dim', distance * 0.32);
      card.style.zIndex = total - distance;
      mark(card, !distance);
      texts[i].classList.toggle('is-active', !distance);
      mark(dots[i], !distance);
    });
    count.textContent = String(active + 1).padStart(2, '0');
  };

  const pick = index => {
    auto = false;
    goTo(index);
  };

  let dragX = null;
  let dragged = false;
  stage.addEventListener('pointerdown', e => {
    dragX = e.clientX;
    dragged = false;
  });
  addEventListener('pointerup', e => {
    if (dragX === null) return;
    const delta = e.clientX - dragX;
    dragX = null;
    if (Math.abs(delta) < 40) return;
    dragged = true;
    pick(active - Math.sign(delta));
  });
  addEventListener('pointercancel', () => { dragX = null; });

  cards.forEach((card, i) => card.addEventListener('click', e => {
    if (dragged && e.detail) {
      dragged = false;
      e.preventDefault();
      return;
    }
    const settled = !e.detail || performance.now() - movedAt > 500;
    if ((i === active && settled) || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    pick(i);
  }));
  stage.addEventListener('dragstart', e => e.preventDefault());
  dots.forEach((dot, i) => dot.addEventListener('click', () => pick(i)));
  root.querySelector('.orbit-prev').addEventListener('click', () => pick(active - 1));
  root.querySelector('.orbit-next').addEventListener('click', () => pick(active + 1));
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') pick(active - 1);
    if (e.key === 'ArrowRight') pick(active + 1);
  });

  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { threshold: 0.4 }).observe(stage);
  setInterval(() => {
    if (auto && inView && !still.matches && !document.hidden && !root.matches(':hover, :focus-within')) goTo(active + 1);
  }, INTERVAL);

  goTo(0);
  movedAt = 0;
  root.classList.add('is-ready');
}
