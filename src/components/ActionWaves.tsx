'use client';

import { useEffect } from 'react';
import { useMotion } from './SceneMotion';

export function ActionWaves() {
  const motion = useMotion();
  useEffect(() => {
    if (motion !== 'active') return;
    // Capture the origin before the action changes the layout or closes a dialog.
    let wave: HTMLSpanElement | undefined;
    function ripple(event: MouseEvent) {
      if (!event.isTrusted || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
      const control = event.target.closest('button[data-wave], a[data-wave]');
      if (!control || control.matches(':disabled, [aria-disabled=true]') ||
          typeof control.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) return;
      if (control instanceof HTMLButtonElement && control.type === 'submit' && control.form?.matches(':invalid')) return;
      const rect = control.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      // Keyboard activation and implicit form submission have no pointer location.
      const x = event.detail ? event.clientX : cx;
      const y = event.detail ? event.clientY : cy;
      const leanX = Math.max(-28, Math.min(28, x - cx));
      const leanY = Math.max(-20, Math.min(20, y - cy));
      wave?.remove();
      const front = document.createElement('span');
      wave = front;
      front.className = 'sir-action-wave';
      front.setAttribute('aria-hidden', 'true');
      front.style.left = x + 'px';
      front.style.top = y + 'px';
      document.body.append(front);
      const animation = front.animate([
        {transform:'translate(-50%,-50%) scale(.12)', opacity:0},
        {transform:'translate(-50%,-50%) scale(.085)', opacity:.95, offset:.1},
        {transform:'translate(-50%,-50%) scale(.45)', opacity:.67, offset:.36},
        {transform:'translate(-50%,-50%) translate(' + leanX + 'px,' + leanY + 'px) scale(1)', opacity:0}
      ], {duration:680, easing:'cubic-bezier(.32,.48,.41,1)', fill:'forwards'});
      animation.onfinish = animation.oncancel = () => {
        front.remove();
        if (wave === front) wave = undefined;
      };
    }
    document.addEventListener('click', ripple, true);
    return () => {
      document.removeEventListener('click', ripple, true);
      wave?.remove();
    };
  }, [motion]);
  return null;
}
