import { env, pipeline } from './speech-3.8.1/transformers.min.js';

// Load only the pinned English model. Audio stays in the worker.
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = new URL('./speech-3.8.1/', import.meta.url).href;
env.backends.onnx.wasm.numThreads = 1;

try {
  const transcribe = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny.en', {
    revision: '794207fec2761281fe63a23a94b7e9f53a4efbc1',
    device: 'wasm', dtype: 'q8',
  });
  self.onmessage = async ({ data }) => {
    try {
      const result = await transcribe(data.samples, { max_new_tokens: 80 });
      self.postMessage({ id: data.id, text: result.text });
    } catch {
      self.postMessage({ id: data.id, error: true });
    }
  };
  self.postMessage({ ready: true });
} catch {
  self.postMessage({ error: true });
}
