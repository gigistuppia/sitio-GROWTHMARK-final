const LIFT = '.btn-spark, .btn-spark-light';
const WRAP = '.btn-quiet';
const STEP = 1 / 240;

const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canHover && !lessMotion) {
  const spring = (value, stiffness, damping) => ({
    value,
    speed: 0,
    to(target, seconds) {
      for (let left = seconds; left > 0; left -= STEP) {
        const dt = Math.min(STEP, left);
        this.speed += ((target - this.value) * stiffness - this.speed * damping) * dt;
        this.value += this.speed * dt;
      }
      return this.value;
    },
    set(next) { this.value = next; this.speed = 0; }
  });
  const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));

  const shape = document.createElement('div');
  shape.className = 'hover-shape';
  shape.setAttribute('aria-hidden', 'true');
  document.body.append(shape);

  const x = spring(0, 1100, 66);
  const y = spring(0, 1100, 66);
  const width = spring(12, 900, 60);
  const height = spring(12, 900, 60);
  const radius = spring(6, 900, 60);
  const press = spring(1, 900, 60);
  const lifted = new Map();
  const mouse = { x: 0, y: 0, down: false };

  let active = null;
  let frame = 0;
  let last = 0;
  let follow = 1;
  let hiddenAt = 0;

  const moveButtons = seconds => {
    for (const [button, s] of lifted) {
      const on = button === active;
      let dx = 0;
      let dy = 0;
      if (on) {
        const r = button.getBoundingClientRect();
        dx = clamp((mouse.x - r.left - r.width / 2) / (r.width / 2), 1) * Math.min(3, r.width * 0.02);
        dy = clamp((mouse.y - r.top - r.height / 2) / (r.height / 2), 1) * Math.min(2, r.height * 0.04);
      }
      s.x.to(dx, seconds);
      s.y.to(dy, seconds);
      s.scale.to(on ? (mouse.down ? 0.97 : 1.025) : 1, seconds);
      if (!on && Math.abs(s.x.value) + Math.abs(s.y.value) + Math.abs(s.scale.value - 1) < 0.01) {
        button.style.removeProperty('translate');
        button.style.removeProperty('scale');
        lifted.delete(button);
        continue;
      }
      button.style.translate = `${s.x.value}px ${s.y.value}px`;
      button.style.scale = s.scale.value;
    }
  };

  const moveShape = seconds => {
    let tx = mouse.x;
    let ty = mouse.y;
    let w = 12;
    let h = 12;
    let r = 6;
    let scale = mouse.down ? 0.8 : 1;
    const wraps = active?.matches(WRAP);

    if (wraps) {
      const box = active.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      tx = cx + (mouse.x - cx) * 0.08;
      ty = cy + (mouse.y - cy) * 0.1;
      w = box.width + 12;
      h = box.height + 8;
      r = h / 2;
      scale = mouse.down ? 0.95 : 1;
    } else if (active) {
      w = h = 5;
      r = 2.5;
    }

    follow = wraps ? 0 : Math.min(1, follow + 9 * seconds);
    if (follow === 1) { x.set(tx); y.set(ty); }
    x.to(tx, seconds);
    y.to(ty, seconds);
    const sw = Math.max(0, width.to(w, seconds));
    const sh = Math.max(0, height.to(h, seconds));
    shape.style.width = `${sw}px`;
    shape.style.height = `${sh}px`;
    shape.style.borderRadius = `${Math.max(0, radius.to(r, seconds))}px`;
    shape.style.transform = `translate3d(${x.value - sw / 2}px, ${y.value - sh / 2}px, 0) scale(${press.to(scale, seconds)})`;
  };

  const tick = now => {
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    moveButtons(seconds);
    moveShape(seconds);
    frame = active || lifted.size || now - hiddenAt < 400 ? requestAnimationFrame(tick) : 0;
  };

  const enter = button => {
    if (button === active) return;
    if (!active && !shape.classList.contains('is-on')) {
      x.set(mouse.x);
      y.set(mouse.y);
      [[width, 12], [height, 12], [radius, 6], [press, 1]].forEach(([s, v]) => s.set(v));
      follow = 1;
    }
    active = button;
    mouse.down = false;
    if (button) {
      shape.dataset.state = button.matches(WRAP) ? 'wrap' : 'dot';
      if (button.matches(LIFT) && !lifted.has(button)) {
        lifted.set(button, { x: spring(0, 500, 45), y: spring(0, 500, 45), scale: spring(1, 500, 45) });
      }
    } else {
      hiddenAt = performance.now();
    }
    shape.classList.toggle('is-on', !!button);
    document.documentElement.classList.toggle('has-hover-shape', !!button);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const find = el => el?.closest?.(`${LIFT}, ${WRAP}`) ?? null;

  const track = e => {
    if (e.pointerType !== 'mouse') return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    enter(find(e.target));
  };

  addEventListener('pointermove', track, { passive: true });
  addEventListener('pointerover', track, { passive: true });

  addEventListener('pointerdown', e => {
    track(e);
    if (e.pointerType !== 'mouse' || !active) return;
    mouse.down = true;
    const ring = document.createElement('div');
    ring.className = 'hover-ripple';
    ring.style.left = `${e.clientX}px`;
    ring.style.top = `${e.clientY}px`;
    ring.addEventListener('animationend', () => ring.remove());
    document.body.append(ring);
  }, { passive: true });

  addEventListener('pointerup', () => { mouse.down = false; }, { passive: true });
  addEventListener('scroll', () => {
    if (active) enter(find(document.elementFromPoint(mouse.x, mouse.y)));
  }, { passive: true });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) enter(null); });
  addEventListener('blur', () => enter(null));
}
