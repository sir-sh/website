import { useEffect, useRef, useState } from 'react';

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: (event: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start(): void;
  abort(): void;
}
type Constructor = new () => Recognition;

function recognition() {
  const browser = window as Window & { SpeechRecognition?: Constructor; webkitSpeechRecognition?: Constructor };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

export function useVoice() {
  const [capabilities, setCapabilities] = useState({ mic: false, speakers: false });
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [interim, setInterim] = useState('');
  const [notice, setNotice] = useState('');
  const capture = useRef<Recognition | null>(null);
  const reading = useRef<SpeechSynthesisUtterance | null>(null);
  const timeout = useRef<number | undefined>(undefined);

  function stop(message = '') {
    window.clearTimeout(timeout.current);
    const active = capture.current;
    capture.current = null;
    try { active?.abort(); } catch { /* The browser may already have stopped. */ }
    if (reading.current) {
      reading.current = null;
      window.speechSynthesis.cancel();
    }
    setListening(false);
    setSpeaking(false);
    setInterim('');
    setNotice(message);
  }

  useEffect(() => {
    const synth = window.speechSynthesis;
    const update = () => {
      synth?.getVoices();
      setCapabilities({ mic: !!recognition() && window.isSecureContext, speakers: !!synth && !!window.SpeechSynthesisUtterance });
    };
    update();
    const hide = () => { if (document.hidden) stop(); };
    synth?.addEventListener('voiceschanged', update);
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', hide);
    return () => {
      synth?.removeEventListener('voiceschanged', update);
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', hide);
      stop();
    };
  }, []);

  function listen(send: (words: string) => void) {
    stop();
    const Recognizer = recognition();
    if (!Recognizer) return stop('Voice input is unavailable. You can still type.');
    const failed = 'I didn’t catch that. Try the microphone again or type your question.';
    try {
      const session = new Recognizer();
      session.lang = 'en-US';
      session.interimResults = true;
      session.continuous = false;
      capture.current = session;
      setListening(true);
      session.onresult = ({ results }) => {
        if (capture.current !== session) return;
        const words = Array.from(results, r => r[0].transcript).join(' ').trim().slice(0, 320);
        if (!Array.from(results).every(r => r.isFinal)) return setInterim(words);
        if (!words) return stop(failed);
        stop();
        send(words);
      };
      session.onerror = ({ error }) => {
        if (capture.current !== session) return;
        stop(error === 'not-allowed' || error === 'service-not-allowed'
          ? 'Microphone access is blocked. Allow it in your browser or type below.'
          : error === 'network' ? 'The browser’s speech service is unavailable. Try typing instead.' : failed);
      };
      session.onend = () => { if (capture.current === session) stop(failed); };
      timeout.current = window.setTimeout(() => stop(failed), 25000);
      session.start();
    } catch { stop('Couldn’t start the microphone. Try typing instead.'); }
  }

  function speak(answer: string) {
    stop();
    if (!capabilities.speakers || document.hidden) return;
    const failed = 'Audio unavailable. The reply is on screen.';
    try {
      const speech = new SpeechSynthesisUtterance(answer);
      speech.lang = 'en-US';
      const voices = window.speechSynthesis.getVoices().filter(v => v.localService && /^en[-_]/i.test(v.lang));
      speech.voice = voices.find(v => /Daniel|Arthur|Oliver|George/i.test(v.name)) ?? voices[0] ?? null;
      if (speech.voice) speech.lang = speech.voice.lang;
      reading.current = speech;
      speech.onstart = () => { if (reading.current === speech) setSpeaking(true); };
      speech.onboundary = () => {
        if (reading.current === speech) window.dispatchEvent(new Event('sir-word'));
      };
      const finish = (notice = '') => {
        if (reading.current !== speech) return;
        reading.current = null;
        window.clearTimeout(timeout.current);
        setSpeaking(false);
        setNotice(notice);
      };
      speech.onerror = () => finish(failed);
      speech.onend = () => finish();
      timeout.current = window.setTimeout(() => stop(failed), 30000);
      window.speechSynthesis.speak(speech);
    } catch { stop(failed); }
  }

  return { ...capabilities, listening, speaking, interim, notice, stop, speak, listen };
}
