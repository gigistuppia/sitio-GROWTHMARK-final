const targets = [...document.querySelectorAll('.services-grid--3 .service-card, .why-col, .orbit-stage')];

if (targets.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const clamp = value => Math.min(1, Math.max(0, value));
  const easeOut = t => 1 - (1 - t) ** 2;
  const easeInOut = t => t * t * (3 - 2 * t);
  const items = targets.map(el => ({ el, orbit: el.matches('.orbit-stage'), enter: null, leave: 0 }));
  let viewport = 0;
  let last = 0;
  let frame = 0;

  const measure = () => {
    viewport = innerHeight;
    const width = document.documentElement.clientWidth;
    items.forEach(item => {
      let top = 0;
      let left = 0;
      for (let node = item.el; node; node = node.offsetParent) {
        top += node.offsetTop;
        left += node.offsetLeft;
      }
      const alone = item.el.offsetWidth > width * 0.6 || item.orbit;
      item.top = top;
      item.bottom = top + item.el.offsetHeight;
      item.side = alone ? 0 : ((left + item.el.offsetWidth / 2) / width) * 2 - 1;
    });
  };

  const paint = item => {
    const { el, orbit, side } = item;
    const enter = easeOut(item.enter);
    const leave = easeInOut(item.leave);
    const rest = 1 - enter;
    if (orbit) el.style.setProperty('--open', (0.1 + 0.9 * enter) * (1 - 0.7 * leave));
    if (!rest && !leave) {
      el.style.transform = el.style.opacity = el.style.willChange = '';
      return;
    }
    const x = side * (96 * rest - 72 * leave);
    const y = 112 * rest + (orbit ? 16 : 72) * leave;
    const tiltX = 42 * rest - 28 * leave;
    const tiltY = side * -30 * rest;
    const scale = 1 - 0.12 * rest - 0.2 * leave;
    el.style.willChange = 'transform, opacity';
    el.style.transform = `perspective(1100px) translate3d(${x}px, ${y}px, 0) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${scale})`;
    el.style.opacity = clamp(item.enter * 3) * (1 - item.leave ** 2);
  };

  const tick = now => {
    const blend = 1 - Math.exp(-Math.min(now - last, 64) / 90);
    let moving = false;
    last = now;
    items.forEach(item => {
      const top = (item.top - scrollY) / viewport;
      const bottom = (item.bottom - scrollY) / viewport;
      const enterTo = clamp((0.98 - top - (item.side + 1) * 0.04) / 0.46);
      const leaveTo = clamp((0.42 - bottom) / 0.32);
      if (item.enter === null) {
        item.enter = enterTo;
        item.leave = leaveTo;
        paint(item);
        return;
      }
      if (item.enter === enterTo && item.leave === leaveTo) return;
      item.enter += (enterTo - item.enter) * blend;
      item.leave += (leaveTo - item.leave) * blend;
      if (Math.abs(enterTo - item.enter) < 0.001) item.enter = enterTo;
      if (Math.abs(leaveTo - item.leave) < 0.001) item.leave = leaveTo;
      paint(item);
      moving = true;
    });
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  measure();
  wake();
  addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(() => { measure(); wake(); }).observe(document.body);
  addEventListener('resize', () => { measure(); wake(); });
}
