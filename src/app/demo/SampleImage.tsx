import { Component, useEffect, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useMotion } from '@/components/SceneMotion';
import styles from './demo.module.css';

const Mosaic = dynamic(() => import('./Mosaic'), { ssr: false });
const samples = [
  { src: '/artwork/closing.webp', alt: 'Sir in a tuxedo against a golden sunburst', title: 'Golden hour', ratio: '850 / 478' },
  { src: '/artwork/microphone.webp', alt: 'A gold studio microphone framed by laurel leaves', title: 'On air', ratio: '460 / 613' },
  { src: '/artwork/terminal.webp', alt: 'A vintage gold desktop computer with a dark screen', title: 'The terminal', ratio: '460 / 503' },
];

// The final image is independent of the optional WebGL layer.
class EffectBoundary extends Component<{ children: ReactNode; finish: () => void }> {
  state = { failed:false };
  static getDerivedStateFromError() { return { failed:true }; }
  componentDidCatch() { this.props.finish(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function SampleImage({ turn, pending }: { turn: number; pending: boolean }) {
  const sample = samples[(turn - 1) % samples.length];
  const [attempt, retry] = useState(0);
  return <Artwork key={attempt} sample={sample} pending={pending}
    retry={() => retry(count => count + 1)} />;
}

function Artwork({ sample, pending, retry }: {
  sample: typeof samples[number]; pending: boolean; retry: () => void;
}) {
  const motion = useMotion();
  const [load, setLoad] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const [finished, setFinished] = useState(!pending || motion !== 'active');
  const ready = !pending && load === 'loaded';
  const failed = load === 'failed';
  const animate = !failed && !finished && motion === 'active';
  const visible = ready && !animate;

  // Bound both a stalled download and an interrupted shader or animation.
  useEffect(() => {
    if (load !== 'loading') return;
    const timeout = window.setTimeout(() => setLoad('failed'), 15000);
    return () => window.clearTimeout(timeout);
  }, [load]);
  useEffect(() => {
    if (finished) return;
    const timeout = window.setTimeout(() => setFinished(true), motion !== 'active' ? 0 : ready ? 3500 : 5000);
    return () => window.clearTimeout(timeout);
  }, [finished, motion, ready]);

  function finish() { setFinished(true); }
  return <figure className={styles.artwork}>
    <div className={styles.frame} style={{ aspectRatio:sample.ratio }} aria-busy={!visible && !failed}>
      {!failed && <Image fill unoptimized loading="eager" src={sample.src} alt={sample.alt}
        style={{ visibility: visible ? 'visible' : 'hidden' }}
        onLoad={() => setLoad('loaded')} onError={() => setLoad('failed')} />}
      {animate && <EffectBoundary finish={finish}>
        <Mosaic src={sample.src} ready={ready} finish={finish} />
      </EffectBoundary>}
      {failed && <button className={styles.action} type="button" onClick={retry}>Retry image</button>}
    </div>
    <figcaption role="status">
      {failed ? 'Sample image unavailable' : visible ? sample.title : ready ? 'Revealing image…' : 'Preparing image…'}
      {visible && <a href={sample.src} download>Download</a>}
    </figcaption>
  </figure>;
}
