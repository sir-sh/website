'use client';

import { useEffect, useRef, useState } from 'react';
import { AgentAvatar } from './AgentAvatar';
import { SirPortrait } from './SirPortrait';
import { useMotion } from './SceneMotion';
import styles from '../app/home.module.css';

const cues = [
  ['idle', 'Morning briefing', '“Sir, what needs my attention?”', 2400],
  ['listening', 'Listening', '“Sir, what needs my attention?”', 2300],
  ['thinking', 'Checking two workspaces', 'Website and CLI agents are checking for changes.', 2800],
  ['speaking', 'Sir', '“Your site is clean. Three CLI changes need review.”', 3700],
  ['result', 'Ready for review', '“You have three changes to review.”', 2400],
  ['idle', 'Briefing complete', '“You have three changes to review.”', 0],
] as const;

export function Briefing() {
  const view = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [announcement, announce] = useState('');
  const motion = useMotion();
  const [phase, label, line, duration] = cues[index];

  function advance() {
    const next = duration ? index + 1 : 0;
    setIndex(next);
    announce(cues[next][1] + '. ' + cues[next][2]);
  }

  // Run once, silently. Count only the time Sir is actually in view.
  useEffect(() => {
    const root = view.current;
    if (!duration || motion !== 'active' || !root || !window.IntersectionObserver) return;
    let visible = false;
    let remaining: number = duration;
    let timer: number | undefined;
    let started = 0;
    function sync() {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
        remaining -= performance.now() - started;
      }
      if (!visible || document.hidden) return;
      started = performance.now();
      timer = window.setTimeout(() => {
        announce('');
        setIndex(index + 1);
      }, remaining);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.45;
      sync();
    }, { threshold: 0.45 });
    observer.observe(root);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.clearTimeout(timer);
    };
  }, [index, duration, motion]);

  return (
    <div className={styles.portrait} ref={view} role="group" aria-label="Sample morning briefing">
      <SirPortrait priority phase={phase} />
      {index >= 4 && <div className={styles.briefCard}>
        <strong>Workspaces</strong>
        <span>Website <b>Clean</b></span>
        <span>CLI <b>3 changes</b></span>
      </div>}
      <div className={styles.transcript}>
        <div key={index}>
          <span className={styles.cue}>{index === 2 && <>
            <AgentAvatar name="Website" size={28} working />
            <AgentAvatar name="CLI" size={28} working />
          </>}Demo · {label}</span>
          <div>{line}</div>
        </div>
        <span className="sr-only" role="status" aria-atomic="true">{announcement}</span>
        <button type="button" onClick={advance}
          aria-label={duration ? 'Next briefing step' : 'Replay briefing'}>
          <span aria-hidden="true">{duration ? '→' : '↻'}</span>
        </button>
      </div>
    </div>
  );
}
