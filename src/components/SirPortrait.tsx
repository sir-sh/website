'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { mount } from './butler/mount';
import { useMotion } from './SceneMotion';

type Phase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'result';
export function SirPortrait({ priority = false, phase = 'idle', playback = false }: { playback?: boolean; priority?: boolean; phase?: Phase }) {
  const host = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useEffect(() => {
    if (motion === 'active' && host.current) return mount(host.current);
  }, [motion]);

  return (
    <div ref={host} className="sir-portrait" data-phase={phase} data-playback={playback} aria-hidden="true">
      <canvas className="sir-wave" />
      <Image src="/artwork/butler.webp" alt="" width={936} height={780} preload={priority} unoptimized />
    </div>
  );
}
