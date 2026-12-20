'use client';

import { Component, useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ThinkingOrb, type OrbState } from 'thinking-orbs';
import { VoiceBeam } from 'voice-glow';
import { BorderBeam } from 'border-beam';
import { useMotion } from '@/components/SceneMotion';
import { AgentAvatar, isAgent } from '@/components/AgentAvatar';
import { SirPortrait } from '@/components/SirPortrait';
import { SymbolIcon } from '@/components/Symbol';
import { dismiss, respond, start, type Demo, type Widget } from './dialogue';
import { useVoice } from './useVoice';
import { FilePicker } from './FilePicker';
import { inspectFiles, selectionError } from './files';
import { Widgets } from './Widgets';
import styles from './demo.module.css';

const MetalFx = dynamic(() => import('metal-fx').then(module => module.MetalFx), { ssr: false });

// WebGL can pass the initial support check and still fail on OffscreenCanvas.
// Keep the boundary around the decoration so the draft and button survive.
class SendRim extends Component<{ active: boolean }> {
  state = { failed: false, started: false };

  // Reuse the same graphics context across drafts, even on rapid delete/retype.
  static getDerivedStateFromProps({ active }: { active: boolean }) {
    return active ? { started: true } : null;
  }

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.started || this.state.failed) return null;
    return (
      <MetalFx aria-hidden="true" className={styles.rim} variant="circle" theme="dark"
        paused={!this.props.active} preset="chromatic" ringCssPx={3} glowGain={0.65} innerShadow>
        <span />
      </MetalFx>
    );
  }
}

type Turn = { question: string; answer: string };

type Work = [string, OrbState];
const integrations: Partial<Record<Widget, Work>> = {
  calendar: ['Calendar', 'searching'], inbox: ['Mail', 'connecting'], github: ['GitHub', 'searching'],
  earnings: ['Stripe', 'connecting'], workflows: ['Workflows', 'working'], registry: ['Registry', 'searching'],
  image: ['Studio', 'composing'], devices: ['Gateway', 'connecting'], routine: ['Scheduler', 'working'],
};
const releaseTeam: Work[] = [['Scout', 'searching'], ['Editor', 'composing'], ['Reviewer', 'solving']];

export function Conversation() {
  const [demo, setDemo] = useState(start);
  const [preview, setPreview] = useState<Demo>();
  const [files, setFiles] = useState<File[]>([]);
  // Recognition can finish after the selection has changed.
  const hasAttachments = useRef(false);
  useLayoutEffect(() => { hasAttachments.current = files.length > 0; }, [files.length]);
  const [inspection, setInspection] = useState('');
  const [fileError, setFileError] = useState('');
  const generation = useRef(0);
  const [draft, setDraft] = useState('');
  const [spoken, setSpoken] = useState(false);
  const [pending, setPending] = useState('');
  const [work, setWork] = useState<Work[]>([]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [sound, setSound] = useState(false);
  const audible = useRef(false);
  function enableVoice(value: boolean) {
    audible.current = value;
    setSound(value);
  }
  const [writing, setWriting] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'browser' | 'device'>();
  const timer = useRef<number | undefined>(undefined);
  const history = useRef<HTMLDialogElement>(null);
  const permission = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const voice = useVoice();
  const motion = useMotion();
  const ready = !!draft.trim() || files.length > 0;
  const processing = voice.transcribing || (spoken && !!pending);
  const glow = processing ? 'processing' : voice.listening ? 'listening' : undefined;
  const question = pending || turns.at(-1)?.question;
  const phase = processing || pending || voice.busy ? 'thinking' : voice.listening ? 'listening' : voice.speaking ? 'speaking' :
    writing && draft.trim() ? 'listening' : question ? 'result' : 'idle';

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function addFiles(incoming: FileList) {
    if (!incoming.length) return;
    const next = [...files, ...Array.from(incoming)];
    const error = selectionError(next);
    setFileError(error);
    if (!error) setFiles(next);
  }

  async function inspect() {
    cancel();
    const turn = generation.current;
    setFileError('');
    const question = draft.trim() || 'Inspect attachments';
    setPending(question);
    setWork([['Files', 'searching']]);
    try {
      const answer = await inspectFiles(files);
      if (turn !== generation.current) return;
      setInspection(answer);
      setDemo({ ...demo, answer: 'I checked the file details in this browser.', offer: undefined, suggestions: start.suggestions });
      setTurns(items => [...items.slice(-19), {question, answer}]);
      setFiles(current => current.filter(file => !files.includes(file)));
      setDraft(current => current === draft ? '' : current);
      if (stage.current && stage.current.getBoundingClientRect().top < -80)
        stage.current.scrollIntoView({ block: 'start' });
    } catch {
      if (turn === generation.current) setFileError('Could not inspect these files. Check the formats and try again.');
    } finally {
      if (turn === generation.current) setPending('');
    }
  }

  function cancel() {
    generation.current++;
    setPreview(undefined);
    window.clearTimeout(timer.current);
    setPending('');
    setSpoken(false);
    voice.stop();
  }

  function ask(value: string, fromVoice = false) {
    const words = value.trim().slice(0, 320);
    if (!words) return;
    const jobs: Work[] = [];
    const next = respond(demo, words, ids => {
      if (ids.includes('release')) jobs.push(...releaseTeam);
      else for (const id of ids) {
        const job = integrations[id];
        if (job) jobs.push(job);
      }
    });
    if (next === start) return reset();
    cancel();
    if (next.imageTurn !== demo.imageTurn) setPreview(next);
    setSpoken(fromVoice);
    setPending(words);
    setWork(jobs);
    // The sticky composer can be several widgets below the companion on mobile.
    if (jobs.length && stage.current && stage.current.getBoundingClientRect().top < -80)
      stage.current.scrollIntoView({ block: 'start' });
    timer.current = window.setTimeout(() => {
      setInspection('');
      setDemo(next);
      setPreview(undefined);
      // A new widget can land above the visible area on a stacked dashboard.
      if (stage.current && stage.current.getBoundingClientRect().top < -80)
        stage.current.scrollIntoView({ block: 'start' });
      setPending('');
      setTurns(items => [...items.slice(-19), { question: words, answer: next.answer }]);
      if (audible.current && !document.hidden) voice.speak(next.answer);
    }, jobs.length ? 1800 : 850);
  }

  function reset() {
    cancel();
    setDraft('');
    setFiles([]);
    setFileError('');
    setInspection('');
    setDemo(start);
    setTurns([]);
    setMode(undefined);
    enableVoice(false);
    input.current?.focus();
  }

  function remove(id: Widget) {
    cancel();
    setInspection('');
    setDemo(dismiss(demo, [id]));
    input.current?.focus({ preventScroll: true });
  }

  function startMic(choice: 'browser' | 'device') {
    permission.current?.close();
    if (!mode) enableVoice(voice.speakers);
    setMode(choice);
    cancel();
    function transcript(words: string) {
      if (!hasAttachments.current) return ask(words, true);
      setDraft(current => (current ? current + ' ' + words : words).slice(0, 320));
      input.current?.focus();
    }
    if (choice === 'device') voice.listenLocal(transcript);
    else voice.listen(transcript);
  }

  function microphone() {
    if (voice.listening || voice.busy) return cancel();
    if (mode && (mode === 'browser' || voice.localReady)) return startMic(mode);
    cancel();
    permission.current?.showModal();
  }

  const visible = preview ?? demo;
  const active = visible.widgets.length > 0;
  return <div className={styles.demo}>
    <div className={styles.toolbar}>
      <h1>Talk to Sir</h1>
      <span className={styles.badge}>Sample data</span>
      <div className={styles.tools}>
        <button type="button" disabled={!turns.length} onClick={() => { cancel(); history.current?.showModal(); }}>History</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
    </div>

    <div ref={stage} className={styles.stage} data-layout={!active ? 'focus' : visible.widgets.length < 3 ? 'split' : 'board'}>
      <div className={styles.space}>
        {active && <Widgets demo={visible} preparingImage={!!preview} ask={ask} close={remove} />}
      </div>
      <div className={styles.companion}>
        <div className={styles.actor}><SirPortrait priority phase={phase} playback={voice.speaking} /></div>
        <div className={styles.dialogue}>
          <div className={styles.question}>{voice.listening ? voice.interim || (voice.transcribing ? 'Voice input' : 'Listening…') : question || 'Voice & text demo'}</div>
          <div role="status" aria-atomic="true" className={styles.reply}>
            {voice.busy || (voice.transcribing ? 'Transcribing…' : voice.listening ? 'Go ahead, I’m listening.' : pending && work.length ? (
              <span className={styles.activity}>
                <span className={styles.activityLabel}>Working on it</span>
                {work.map(([name, state]) => (
                  <span key={name}>
                    <span className={styles.workIcon}>
                      {isAgent(name) && <AgentAvatar name={name} working size={44} />}
                      <ThinkingOrb aria-hidden="true" size={isAgent(name) ? 20 : 32} theme="dark" color="#79dfff"
                        state={state} paused={motion !== 'active'} />
                    </span>
                    {name}
                  </span>
                ))}
              </span>
            ) : pending ? 'One moment…' : inspection || demo.answer)}
          </div>
        </div>
      </div>
      <div className={styles.console}>
        <div role="group" aria-label="Try asking" className={styles.suggestions}>
          {demo.suggestions.map(text => <button data-wave key={text} type="button" onClick={() => ask(text)}>{text}</button>)}
        </div>
        <form className={styles.composer} data-voice-glow={glow} onDragOver={event => {
          if (event.dataTransfer.types.includes('Files')) event.preventDefault();
        }} onDrop={event => {
          if (!event.dataTransfer.files.length) return;
          event.preventDefault();
          addFiles(event.dataTransfer.files);
        }} onSubmit={event => {
          event.preventDefault();
          if (files.length) { void inspect(); return; }
          if (!draft.trim()) return;
          ask(draft);
          setDraft('');
          if (window.matchMedia('(pointer: coarse)').matches) input.current?.blur();
        }}>
          <FilePicker motion={motion === 'active'} add={addFiles} />
          {(voice.mic || voice.local) && <button data-wave className={styles.mic} type="button" onClick={microphone} aria-pressed={!!voice.busy || voice.listening}
            title={voice.listening || voice.busy ? 'Cancel listening' : 'Talk to Sir'} aria-label={voice.listening || voice.busy ? 'Cancel listening' : 'Use microphone'}>
            <SymbolIcon name={voice.listening || voice.busy ? 'stop' : 'mic'} />
          </button>}
          <input ref={input} aria-label="Message Sir" placeholder={voice.transcribing ? 'Transcribing…' : voice.listening ? 'Listening…' : files.length ? 'Inspect files locally…' : 'Ask about the demo…'}
            autoComplete="off" autoCapitalize="sentences" maxLength={320} value={draft} onFocus={() => setWriting(true)}
            onBlur={() => setWriting(false)} onChange={event => {
              if (voice.listening || voice.speaking || voice.busy) voice.stop();
              setDraft(event.target.value);
            }} />
          <div className={styles.dispatch}>
            <button data-wave type="submit" className={styles.send} disabled={!ready} aria-label="Send message">
              <SymbolIcon name="send" />
            </button>
            <SendRim active={ready && motion === 'active'} />
          </div>
          {/* Keep the form and its focus intact when visitors pause motion. */}
          {motion === 'active' && glow && (
            <VoiceBeam className={styles.voiceGlow} aria-hidden="true" theme="dark"
              level={voice.level} bend={16} borderRadius={40}
              motion={processing ? () => ({
                gather: 1, offset: Math.sin(performance.now() / 400) * 0.72, heldLevel: 0.55, stretch: 0.32,
              }) : undefined}>
              <span />
            </VoiceBeam>
          )}
          {motion === 'active' && !glow && (
            <BorderBeam className={styles.beam} aria-hidden="true" size="md" colorVariant="colorful"
              css={'[data-beam="{id}"] { --beam-angle-{id}: 0deg; }'}
              duration={3.6} borderRadius={40} strength={writing || pending ? 0.9 : 0.65}>
              <span />
            </BorderBeam>
          )}
        </form>
        {files.length > 0 && <div className={styles.tray} aria-live="polite">
          {files.map((file, i) => <button key={i} type="button" aria-label={'Remove ' + file.name}
            onClick={() => { setFiles(files.filter((_, n) => n !== i)); setFileError(''); input.current?.focus(); }}>
            <bdi>{file.name}</bdi> ×
          </button>)}
          <small>File details only. Files stay in this browser.</small>
        </div>}
        {fileError && <p className={styles.notice} role="alert">{fileError}</p>}
        <div className={styles.options}>
          {voice.speakers && <button data-wave type="button" aria-pressed={sound} onClick={() => {
            enableVoice(!sound);
            if (voice.busy) return;
            if (sound && !voice.listening) voice.stop();
            else if (!inspection && !pending && !voice.listening) voice.speak(demo.answer);
          }}><SymbolIcon name={sound ? 'audio' : 'mute'} />{sound ? 'Voice on' : 'Voice off'}</button>}
          {mode && <button type="button" onClick={() => { cancel(); permission.current?.showModal(); }}>
            {mode === 'browser' ? 'Browser mic' : 'On device'} ▾
          </button>}
          {(voice.speaking || pending) && <button type="button" onClick={cancel}>Stop</button>}
          {active && <button type="button" onClick={() => ask('Hide widgets')}>Hide widgets</button>}
        </div>
        <p role="alert" className={styles.notice}>{voice.notice}</p>
        {mode === 'browser' && voice.local && voice.notice &&
          <button className={styles.fallback} type="button" onClick={() => permission.current?.showModal()}>Try on-device voice</button>}
        <p className={styles.privacy}>
          {!voice.mic && !voice.local && 'Voice input unavailable in this browser. '}
          This guided demo uses fictional accounts. Nothing is sent to your services.
        </p>
      </div>
    </div>

    <dialog ref={permission} className={styles.modal} aria-labelledby="voice-title">
      <h2 id="voice-title">Ask by voice</h2>
      <p>Ask one question in English per tap. Leave out private details. {voice.speakers && !mode && 'Spoken replies start on. You can mute them any time.'}</p>
      {voice.mic && <>
        <p>Your browser may send audio to its speech provider for transcription.</p>
        <button data-wave className={styles.confirm} type="button" onClick={() => startMic('browser')}>Start listening</button>
      </>}
      {voice.local && <>
        <p>On-device mode keeps audio here. {!voice.localReady && 'It downloads about 65 MB, including a model from Hugging Face. Tap the mic after it loads.'}</p>
        <button data-wave type="button" onClick={() => startMic('device')}>{voice.localReady ? 'Use on-device mic' : 'Load on-device voice'}</button>
      </>}
      <div><button type="button" onClick={() => permission.current?.close()}>Keep typing</button></div>
    </dialog>
    <dialog ref={history} className={styles.modal} aria-labelledby="history-title">
      <h2 id="history-title">Conversation</h2>
      <p>Last 20 turns in this demo. Reset clears them.</p>
      {turns.slice().reverse().map(({ question, answer }, i) => <article key={i}><strong>{question}</strong><p>{answer}</p></article>)}
      <form method="dialog"><button className={styles.confirm}>Close</button></form>
    </dialog>
  </div>;
}
