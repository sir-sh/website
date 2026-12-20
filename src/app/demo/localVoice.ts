// Record a single short utterance. Do not retain recordings or request the mic
// until the local model has finished downloading and the visitor taps again.
export function captureAudio(
  signal: AbortSignal,
  onReady: () => void,
  onSamples: (samples: Float32Array) => void,
  fail: (message: string) => void,
  onLevel: (level: number) => void,
) {
  const failed = 'Could not record this question. Check microphone access or type below.';
  const silent = 'No speech detected. Tap the microphone to try again.';
  let timer: number | undefined;
  let recorder: MediaRecorder | undefined;
  let stream: MediaStream | undefined;
  let context: AudioContext | undefined;
  function release() {
    window.clearInterval(timer);
    if (recorder?.state === 'recording') recorder.stop();
    stream?.getTracks().forEach(track => track.stop());
    if (context && context.state !== 'closed') void context.close();
  }
  signal.addEventListener('abort', release, { once: true });

  async function record() {
    try {
      context = new AudioContext();
      await context.resume();
      if (signal.aborted) return;
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (signal.aborted) return release();
      const analyser = context.createAnalyser();
      context.createMediaStreamSource(stream).connect(analyser);
      const data = new Float32Array(analyser.fftSize);
      const chunks: Blob[] = [];
      const current = new MediaRecorder(stream);
      recorder = current;
      current.ondataavailable = event => { if (!signal.aborted) chunks.push(event.data); };
      current.onerror = () => { if (!signal.aborted) fail(failed); };
      let voiced = 0;
      let lastSound = 0;
      current.onstop = async () => {
        if (signal.aborted) return;
        release();
        if (voiced < 2) return fail(silent);
        try {
          const audio = await new Blob(chunks, { type: current.mimeType }).arrayBuffer();
          const decoded = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(audio);
          if (!signal.aborted) onSamples(decoded.getChannelData(0).slice());
        } catch { if (!signal.aborted) fail(failed); }
      };
      current.start();
      onReady();
      const start = performance.now();
      timer = window.setInterval(() => {
        analyser.getFloatTimeDomainData(data);
        const rms = Math.sqrt(data.reduce((sum, value) => sum + value * value, 0) / data.length);
        onLevel(Math.min(1, rms * 8));
        const now = performance.now();
        if (rms > 0.012) {
          voiced++;
          lastSound = now;
        }
        if ((voiced >= 2 && now - lastSound > 1250) || now - start > 14000) release();
      }, 70);
    } catch {
      release();
      if (!signal.aborted) fail(failed);
    }
  }

  void record();
}
