'use client';

import { useEffect, useRef, useState } from 'react';
import { SirPortrait } from '@/components/SirPortrait';
import { SymbolIcon } from '@/components/Symbol';
import { isReset, respond, start, type Widget } from './dialogue';
import { useVoice } from './useVoice';
import { Widgets } from './Widgets';
import styles from './demo.module.css';

type Turn = { question: string; answer: string };

export function Conversation() {
  const [demo, setDemo] = useState(start);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [sound, setSound] = useState(false);
  const audible = useRef(false);
  function enableVoice(value: boolean) {
    audible.current = value;
    setSound(value);
  }
  const [writing, setWriting] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [consent, setConsent] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const history = useRef<HTMLDialogElement>(null);
  const permission = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const voice = useVoice();
  const question = pending || turns.at(-1)?.question;
  const phase = voice.listening ? 'listening' : pending ? 'thinking' : voice.speaking ? 'speaking' :
    writing && draft.trim() ? 'listening' : question ? 'result' : 'idle';

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function cancel() {
    window.clearTimeout(timer.current);
    setPending('');
    voice.stop();
  }

  function ask(value: string) {
    const words = value.trim().slice(0, 320);
    if (!words) return;
    if (isReset(words)) return reset();
    cancel();
    setPending(words);
    const next = respond(demo, words);
    timer.current = window.setTimeout(() => {
      setDemo(next);
      // A new widget can land above the visible area on a stacked dashboard.
      if (stage.current && stage.current.getBoundingClientRect().top < -80)
        stage.current.scrollIntoView({ block: 'start' });
      setPending('');
      setTurns(items => [...items.slice(-19), { question: words, answer: next.answer }]);
      if (audible.current && !document.hidden) voice.speak(next.answer);
    }, 850);
  }

  function reset() {
    cancel();
    setDraft('');
    setDemo(start);
    setTurns([]);
    setConsent(false);
    enableVoice(false);
    input.current?.focus();
  }

  function remove(id: Widget) {
    cancel();
    const widgets = demo.widgets.filter(item => item !== id);
    setDemo({ ...demo, widgets, topic: widgets[0] });
    input.current?.focus({ preventScroll: true });
  }

  function startMic() {
    permission.current?.close();
    if (!consent) enableVoice(voice.speakers);
    setConsent(true);
    cancel();
    voice.listen(ask);
  }

  function microphone() {
    if (voice.listening) return cancel();
    if (consent) return startMic();
    cancel();
    permission.current?.showModal();
  }

  const active = demo.widgets.length > 0;
  return <div className={styles.demo}>
    <div className={styles.toolbar}>
      <h1>Talk to Sir</h1>
      <span className={styles.badge}>Sample data</span>
      <div className={styles.tools}>
        <button type="button" disabled={!turns.length} onClick={() => { cancel(); history.current?.showModal(); }}>History</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
    </div>

    <div ref={stage} className={styles.stage} data-layout={!active ? 'focus' : demo.widgets.length < 3 ? 'split' : 'board'}>
      <div className={styles.space}>
        {active && <Widgets demo={demo} ask={ask} close={remove} />}
      </div>
      <div className={styles.companion}>
        <div className={styles.actor}><SirPortrait priority phase={phase} /></div>
        <div className={styles.dialogue}>
          <div className={styles.question}>{voice.listening ? voice.interim || 'Listening…' : question || 'Voice & text demo'}</div>
          <div role="status" aria-atomic="true" className={styles.reply}>
            {voice.listening ? 'Go ahead, I’m listening.' : pending ? 'One moment…' : demo.answer}
          </div>
        </div>
      </div>
      <div className={styles.console}>
        <div role="group" aria-label="Try asking" className={styles.suggestions}>
          {demo.suggestions.map(text => <button key={text} type="button" onClick={() => ask(text)}>{text}</button>)}
        </div>
        <form className={styles.composer} onSubmit={event => {
          event.preventDefault();
          if (!draft.trim()) return;
          ask(draft);
          setDraft('');
          input.current?.blur();
        }}>
          {voice.mic && <button className={styles.mic} type="button" onClick={microphone} aria-pressed={voice.listening}
            title={voice.listening ? 'Cancel listening' : 'Talk to Sir'} aria-label={voice.listening ? 'Cancel listening' : 'Use microphone'}>
            <SymbolIcon name={voice.listening ? 'stop' : 'mic'} />
          </button>}
          <input ref={input} aria-label="Message Sir" placeholder={voice.listening ? 'Listening…' : 'Ask about the demo…'}
            autoComplete="off" autoCapitalize="sentences" maxLength={320} value={draft} onFocus={() => setWriting(true)}
            onBlur={() => setWriting(false)} onChange={event => {
              if (voice.listening || voice.speaking) voice.stop();
              setDraft(event.target.value);
            }} />
          <button type="submit" className={styles.send} disabled={!draft.trim()} aria-label="Send message"><SymbolIcon name="send" /></button>
        </form>
        <div className={styles.options}>
          {voice.speakers && <button type="button" aria-pressed={sound} onClick={() => {
            enableVoice(!sound);
            if (sound && !voice.listening) voice.stop();
            else if (!pending && !voice.listening) voice.speak(demo.answer);
          }}><SymbolIcon name={sound ? 'audio' : 'mute'} />{sound ? 'Voice on' : 'Voice off'}</button>}
          {(voice.speaking || pending) && <button type="button" onClick={cancel}>Stop</button>}
          {active && <button type="button" onClick={() => ask('Hide widgets')}>Hide widgets</button>}
        </div>
        <p role="alert" className={styles.notice}>{voice.notice}</p>
        <p className={styles.privacy}>
          {!voice.mic && 'Voice input unavailable in this browser. '}
          This guided demo uses fictional accounts. Nothing is sent to your services.
        </p>
      </div>
    </div>

    <dialog ref={permission} className={styles.modal} aria-labelledby="voice-title">
      <h2 id="voice-title">Ask by voice</h2>
      <p>Speak one question in English. Your browser may send audio to its speech provider for transcription. Please leave out private details.</p>
      <p>{voice.speakers ? 'Starting turns on spoken replies. You can mute Sir at any time. ' : ''}Tap the microphone again for your next question.</p>
      <div>
        <button type="button" onClick={() => permission.current?.close()}>Keep typing</button>
        <button className={styles.confirm} type="button" onClick={startMic}>Start listening</button>
      </div>
    </dialog>
    <dialog ref={history} className={styles.modal} aria-labelledby="history-title">
      <h2 id="history-title">Conversation</h2>
      <p>Last 20 turns in this demo. Reset clears them.</p>
      {turns.slice().reverse().map(({ question, answer }, i) => <article key={i}><strong>{question}</strong><p>{answer}</p></article>)}
      <form method="dialog"><button className={styles.confirm}>Close</button></form>
    </dialog>
  </div>;
}
