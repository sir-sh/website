import { paint } from './particles.js';

// Observe only phase changes and pointer coordinates, never message or voice content.
export function mount(root) {
  const wave = root.querySelector('.sir-wave');
  const ctx = wave?.getContext('2d');
  if (!ctx || !window.IntersectionObserver || !window.ResizeObserver) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'sir-model';
  let actor = null;
  let disposed = false;
  let visible = false;
  let started = false;
  let pointer = 0;
  let elevation = 0;
  let wordAt = -Infinity;
  let frame = 0;
  let time = 0;
  let last = 0;
  let redraw = true;
  let width = root.clientWidth;
  let beat = false;
  let ringStrength = 0;

  function fallback() {
    root.classList.remove('has-model');
    canvas.removeEventListener('webglcontextlost', fallback);
    canvas.remove();
    actor?.dispose();
    actor = null;
  }

  async function load() {
    if (started || !window.WebGL2RenderingContext) return;
    started = true;
    try {
      const { createScene } = await import('./scene.js');
      if (disposed || !visible || document.hidden) {
        started = false;
        return;
      }
      actor = createScene(canvas);
      if (!actor) return;
      canvas.addEventListener('webglcontextlost', fallback);
      root.append(canvas);
    } catch {
      fallback();
    }
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (!redraw && now - last < 1000 / 30 - 1) return;
    redraw = false;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    time += dt;
    last = now;
    if (!width) return;
    const phase = root.dataset.phase || 'idle';
    if (beat && phase === 'speaking') wordAt = time;
    if (phase !== 'speaking') wordAt = -Infinity;
    let offer;
    if (actor) {
      try {
        offer = actor.draw(time, width, phase, pointer, beat, elevation);
        if (offer) root.classList.add('has-model');
        else fallback();
      } catch {
        fallback();
      }
    }
    const target = root.dataset.playback === 'true' ? 1 : 0;
    ringStrength += (target - ringStrength) * Math.min(1, dt * 12);
    paint(ctx, phase, time, wordAt, offer, ringStrength);
    root.classList.add('has-wave');
    beat = false;
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (disposed || !visible || document.hidden || !width) {
      last = 0;
      ringStrength = 0;
      return;
    }
    // A resized canvas needs a fresh frame, but the voice clock keeps running.
    redraw = true;
    void load();
    frame = requestAnimationFrame(draw);
  }
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const resized = new ResizeObserver(() => {
    width = root.clientWidth;
    const pixels = Math.max(1, Math.min(1320, Math.round(width * 1.8)));
    ctx.canvas.width = pixels;
    ctx.canvas.height = Math.round(pixels / 1.44);
    sync();
  });
  const look = (event) => {
    if (!visible || event.pointerType !== 'mouse' || !width) return;
    const rect = root.getBoundingClientRect();
    pointer = Math.max(-1, Math.min(1, (event.clientX - rect.left - width / 2) / width));
    elevation = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height * 0.33) / width));
  };
  const reset = () => { pointer = elevation = 0; };
  const word = () => { beat = true; };
  seen.observe(root);
  resized.observe(root);
  document.addEventListener('pointermove', look);
  document.addEventListener('pointerleave', reset);
  window.addEventListener('sir-word', word);
  document.addEventListener('visibilitychange', sync);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    seen.disconnect();
    resized.disconnect();
    document.removeEventListener('pointermove', look);
    document.removeEventListener('pointerleave', reset);
    window.removeEventListener('sir-word', word);
    document.removeEventListener('visibilitychange', sync);
    root.classList.remove('has-wave');
    fallback();
  };
}
