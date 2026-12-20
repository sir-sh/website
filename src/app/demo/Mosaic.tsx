import { useEffect, useRef } from 'react';
import { ImageGeneration, type ImageGenerationHandle } from 'img-fx';

const palette = ['#05122d', '#184289', '#279aff', '#91eaff', '#4951c2', '#302766', '#89bfff'];

export default function Mosaic({ src, ready, finish }: {
  src: string; ready: boolean; finish: () => void;
}) {
  const ref = useRef<ImageGenerationHandle>(null);
  useEffect(() => {
    if (ready) ref.current?.triggerReveal({ hold: 'manual' });
  }, [ready]);

  return (
    <ImageGeneration ref={ref} aria-hidden="true" theme="dark" preset="pixels-organic"
      images={src} colors={palette} cardBg="#081832" autoReveal={false} borderRadius={14}
      style={{ position:'absolute', inset:0, pointerEvents:'none' }}
      onCycle={({ phase }) => { if (phase === 'visible') finish(); }}>
      <span />
    </ImageGeneration>
  );
}
