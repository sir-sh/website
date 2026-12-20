'use client';

import Link from 'next/link';
import { AgentAvatar, type AgentName } from './AgentAvatar';
import { SirPortrait } from './SirPortrait';
import { useEffect, useRef, useState } from 'react';
import styles from '@/app/home.module.css';

const scenarios = [
  {
    name: 'Morning briefing',
    request: 'Sir, what needs my attention today?',
    workflow: 'git-status',
    assignment: 'Two agents check the website and CLI in separate workspaces.',
    result: 'The website is clean. The CLI has three changes waiting for review.',
    usage: '2 scripted checks · 1 AI summary',
  },
  {
    name: 'Release notes',
    request: 'Sir, draft the notes for our next release.',
    workflow: 'release-notes',
    assignment: 'A release agent collects the commits since the last tag. A writer prepares a draft.',
    result: 'The draft covers two fixes and a faster startup. It’s ready for your review. Nothing has been published.',
    usage: '1 scripted report · 1 AI draft',
  },
  {
    name: 'Failed checks',
    request: 'Sir, why did my project check fail?',
    workflow: 'pre-release-checks',
    assignment: 'The runner groups duplicate failures and marks the missing dependency for follow-up.',
    result: 'The test runner is missing. I’ve grouped the last three failures in Needs Attention.',
    usage: 'Rule-based diagnosis · 0 AI calls',
  },
  {
    name: 'Disk space',
    request: 'Sir, check my laptop from my phone.',
    workflow: 'disk-free',
    assignment: 'The gateway routes the request to your paired laptop. You approve the local check.',
    result: 'There are 26 GB free on your laptop. No files were removed.',
    usage: '1 local check · 0 AI calls',
  },
  {
    name: 'Research',
    request: 'Sir, what changed between these two reports?',
    workflow: 'file-compare',
    assignment: 'The workflow flags a difference. A research agent compares the two approved reports.',
    result: 'The launch moved from June to July. The budget stayed the same.',
    usage: '1 comparison · 1 AI review',
  },
];

const assignments: Partial<Record<string, AgentName[]>> = {
  'git-status': ['Website', 'CLI'],
  'release-notes': ['Scout', 'Editor'],
  'file-compare': ['Research'],
};

const phases = ['Request', 'Workflow', 'Delegation', 'Result'];

export function DashboardPreview() {
  const [selected, setSelected] = useState(0);
  const [phase, setPhase] = useState(0);
  const scenario = scenarios[selected];
  const agents = assignments[scenario.workflow];
  const last = phase === phases.length - 1;
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [audio, setAudio] = useState<'idle' | 'queued' | 'playing'>('idle');
  const playing = audio === 'playing';
  const [speechError, setSpeechError] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    const update = () => setVoice(synth.getVoices().find(v => v.localService && v.lang.startsWith('en')));
    update();
    synth.addEventListener('voiceschanged', update);
    return () => {
      synth.removeEventListener('voiceschanged', update);
      if (current.current) {
        current.current = null;
        synth.cancel();
      }
    };
  }, []);

  function stop() {
    if (current.current) {
      current.current = null;
      window.speechSynthesis.cancel();
    }
    setAudio('idle');
    setSpeechError(false);
  }

  const lines = [
    scenario.request,
    `Sir finds “${scenario.workflow}” in the workflow registry and checks the local permissions.`,
    scenario.assignment,
    scenario.result,
  ];

  function listen() {
    if (!voice || current.current) return stop();
    const speech = new SpeechSynthesisUtterance(lines[phase]);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.onstart = () => {
      if (current.current === speech) setAudio('playing');
    };
    speech.onboundary = () => {
      if (current.current === speech) window.dispatchEvent(new Event('sir-word'));
    };
    speech.onend = speech.onerror = (event: SpeechSynthesisEvent) => {
      if (current.current !== speech) return;
      current.current = null;
      setAudio('idle');
      setSpeechError(event.type === 'error');
    };
    setSpeechError(false);
    setAudio('queued');
    current.current = speech;
    try { window.speechSynthesis.speak(speech); }
    catch {
      stop();
      setSpeechError(true);
    }
  }

  function show(index: number, step: number) {
    stop();
    setSelected(index);
    setPhase(step);
  }

  return (
    <section className={styles.demo} id="demo" aria-labelledby="demo-title">
      <div>
        <div className={styles.label}>Guided tour</div>
        <h2 id="demo-title">Follow a task.</h2>
        <div className={styles.scenarios} role="group" aria-label="Sample requests">
          {scenarios.map(({ name }, index) =>
            <button type="button" key={name} onClick={() => show(index, 0)} aria-pressed={selected === index}>
              {name}
            </button>
          )}
        </div>
      </div>
      <div className={styles.player}>
        <div className={styles.label}>Sample data · <Link href="/demo" className="content-link">Talk to Sir instead</Link></div>
        <ol aria-label="Demo stages">
          {phases.map((title, index) =>
            <li key={title}>
              <button type="button" onClick={() => show(selected, index)}
                aria-current={index === phase ? 'step' : undefined}>
                {title}
              </button>
            </li>
          )}
        </ol>
        <div className={styles.performance}>
          <SirPortrait playback={playing} phase={playing ? 'speaking' : last ? 'result' : phase === 0 ? 'listening' : 'thinking'} />
          <div className={styles.script} aria-live="polite" aria-atomic="true">
            <div key={selected + '-' + phase}>
              {phase === 2 && agents && <div className={styles.delegates}>
                {agents.map(name => <span key={name}>
                  <AgentAvatar name={name} working />{name}
                </span>)}
              </div>}
              <p>{phase === 0 || last ? `“${lines[phase]}”` : lines[phase]}</p>
              {last && <small>{scenario.usage} during the example task</small>}
              {phase === 1 && <Link href={`/workflows#${scenario.workflow}`}>Inspect this workflow →</Link>}
            </div>
          </div>
        </div>
        <div className={styles.links}>
          <button data-wave type="button" className={styles.secondary} onClick={() => show(selected, last ? 0 : phase + 1)}>
            {last ? 'Start over ↺' : `Next · ${phases[phase + 1]} →`}
          </button>
          {voice && <button data-wave type="button" className={styles.listen} onClick={listen} aria-pressed={audio !== 'idle'}>
            <span aria-hidden="true">{[8,14,22,12,17,8].map((h,i) =>
              <i key={i} style={{height: h, animationDelay: `${i * -85}ms`}} />
            )}</span>
            {audio !== 'idle' ? 'Stop audio' : 'Read aloud'}
          </button>}
        </div>
        {speechError && <p role="status">Audio unavailable. The transcript is above.</p>}
      </div>
    </section>
  );
}
