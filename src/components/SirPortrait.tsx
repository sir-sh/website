'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { useMotion } from './SceneMotion';

type Phase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'result';
type Actor = ReturnType<typeof import('./butler/scene').createScene>;

function paintWave(ctx: CanvasRenderingContext2D, time: number, phase: Phase) {
  const { width, height } = ctx.canvas;
  const direction = phase === 'listening' ? 1 : -1;
  const intensity = phase === 'speaking' ? 1.6 : phase === 'idle' ? 0.8 : 1;
  const color = phase === 'thinking' ? '#8b83ff' : phase === 'speaking' ? '#2bdfdc' : '#358dff';
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(width / 900, height / 240);
  for (let x = 130; x < 450; x += 5) {
    const t = x * 0.025 + time * direction * (phase === 'idle' ? 1.4 : 3.2);
    const envelope = Math.min(1, (450 - x) / 90, (x - 130) / 55);
    for (let band = -8; band <= 8; band++) {
      const offset = t + band * 0.125;
      const y = intensity * (33 * Math.sin(offset) + 10 * Math.cos(offset * 1.7 + time))
        + band * (3 + 2 * Math.cos(t * 0.68));
      ctx.globalAlpha = envelope * (1 - Math.abs(band) / 9) * (0.74 + 0.24 * Math.sin(offset));
      ctx.fillStyle = band === 0 ? '#bcefff' : color;
      const d = band === 0 ? 3 : 1.9;
      ctx.fillRect(x, y, d, d);
      ctx.fillRect(-x, y, d, d);
    }
  }
  ctx.restore();
}

export function SirPortrait({ priority = false, phase = 'idle' }: { priority?: boolean; phase?: Phase }) {
  const host = useRef<HTMLDivElement>(null);
  const wave = useRef<HTMLCanvasElement>(null);
  const state = useRef(phase);
  const motion = useMotion();

  useEffect(() => { state.current = phase; }, [phase]);

  useEffect(() => {
    const root = host.current;
    const ctx = wave.current?.getContext('2d');
    if (!root || !ctx || motion !== 'active' || !('IntersectionObserver' in window)) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'sir-model';
    let actor: Actor = null;
    let disposed = false;
    let visible = false;
    let started = false;
    let pointer = 0;
    let frame = 0;
    let time = 0;
    let last = 0;
    let width = root.clientWidth;
    let beat = false;

    function fallback() {
      root?.classList.remove('has-model');
      canvas.removeEventListener('webglcontextlost', fallback);
      canvas.remove();
      actor?.dispose();
      actor = null;
    }

    async function load() {
      if (started || !window.WebGL2RenderingContext || !root) return;
      started = true;
      try {
        const { createScene } = await import('./butler/scene');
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

    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (last && now - last < 1000 / 30 - 1) return;
      if (last) time += Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!ctx || !root || width === 0) return;
      paintWave(ctx, time, state.current);
      root.classList.add('has-wave');
      if (actor) {
        try {
          if (actor.draw(time, width, state.current, pointer, beat)) root.classList.add('has-model');
          else fallback();
        } catch {
          fallback();
        }
      }
      beat = false;
    }

    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (disposed || !visible || document.hidden || !width) return;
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
      ctx.canvas.height = Math.round(pixels * 240 / 900);
      sync();
    });
    const look = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = root.getBoundingClientRect();
      pointer = Math.max(-1, Math.min(1, 2 * (event.clientX - rect.left) / rect.width - 1));
    };
    const reset = () => { pointer = 0; };
    const word = () => { beat = true; };
    seen.observe(root);
    resized.observe(root);
    root.addEventListener('pointermove', look);
    root.addEventListener('pointerleave', reset);
    window.addEventListener('sir-demo-word', word);
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      root.removeEventListener('pointermove', look);
      root.removeEventListener('pointerleave', reset);
      window.removeEventListener('sir-demo-word', word);
      document.removeEventListener('visibilitychange', sync);
      root.classList.remove('has-wave');
      fallback();
    };
  }, [motion]);

  return (
    <div ref={host} className="sir-portrait" data-phase={phase} aria-hidden="true">
      <canvas className="sir-wave" ref={wave} />
      <Image src="/artwork/butler.webp" alt="" width={936} height={780} preload={priority} unoptimized />
    </div>
  );
}
