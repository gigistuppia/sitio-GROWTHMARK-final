const RUNTIME = 'https://cdn.jsdelivr.net/npm/@splinetool/runtime@2.0.85/build/runtime.js';
const SCENE = '/media/cube.splinecode';

const cube = document.querySelector('.cube');

if (cube) {
  const canvas = cube.querySelector('canvas');
  const video = cube.querySelector('video');
  const wide = window.matchMedia('(min-width: 1024px)');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let app = null;
  let starting = false;
  let visible = false;

  const playVideo = () => {
    if (!video.src) video.src = video.dataset.src;
    video.play().catch(() => {});
  };

  const pageLoaded = new Promise(done => {
    if (document.readyState === 'complete') done();
    else window.addEventListener('load', done, { once: true });
  });

  const start3D = async () => {
    starting = true;
    await pageLoaded;
    try {
      const { Application } = await import(RUNTIME);
      const scene = new Application(canvas, { renderMode: 'continuous', renderer: 'webgl' });
      await scene.load(SCENE);
      app = scene;
      cube.classList.add('is-3d');
      video.pause();
      if (!visible) app.stop();
    } catch {
      cube.classList.add('no-3d');
      if (visible) playVideo();
    }
  };

  const update = () => {
    if (still.matches) return;
    const use3D = wide.matches && !cube.classList.contains('no-3d');
    if (!visible) {
      if (app) app.stop();
      video.pause();
    } else if (use3D) {
      if (app) app.play();
      else if (!starting) start3D();
    } else {
      if (app) app.stop();
      playVideo();
    }
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }, { rootMargin: '300px 0px' }).observe(cube);
  wide.addEventListener('change', update);
}
