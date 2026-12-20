/* eslint-disable @typescript-eslint/no-require-imports */
// The browser imports these same-origin files only after the visitor chooses local voice.
const { copyFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const library = join(__dirname, '../node_modules/@huggingface/transformers');
const output = join(__dirname, '../public/speech-3.8.1');
mkdirSync(output, { recursive: true });
for (const name of ['transformers.min.js', 'ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm']) {
  copyFileSync(join(library, 'dist', name), join(output, name));
}
copyFileSync(join(library, 'LICENSE'), join(output, 'LICENSE.txt'));
