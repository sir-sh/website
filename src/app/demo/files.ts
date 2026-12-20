export const photos = '.png,.jpg,.jpeg,.webp';
export const formats = '.txt,.md,.csv,.log,.json,.yaml,.yml,.pdf,' + photos;

export function selectionError(files: File[]) {
  if (files.length > 3) return 'Choose up to three files.';
  if (files.some(f => !f.size) || files.reduce((total, f) => total + f.size, 0) > 1048576)
    return 'Choose nonempty files up to 1 MiB combined.';
  if (files.some(f => !formats.split(',').some(ext => f.name.toLowerCase().endsWith(ext))))
    return 'Use text, Markdown, CSV, JSON, YAML, logs, PDF, PNG, JPEG or WebP.';
  return '';
}

// Demo inspection is browser-only. No file data enters dialogue routing or speech.
export async function inspectFiles(files: File[]) {
  const summaries = [];
  for (const file of files) {
    const ext = file.name.split('.').pop()!.toLowerCase();
    const data = await file.arrayBuffer();
    let detail = '';
    if (['png','jpg','jpeg','webp','pdf'].includes(ext)) {
      const header = String.fromCharCode(...new Uint8Array(data, 0, Math.min(12, data.byteLength)));
      const valid = ext === 'pdf' ? header.startsWith('%PDF-') : ext === 'png' ? header.startsWith('\x89PNG\r\n\x1a\n') :
        ext === 'webp' ? header.startsWith('RIFF') && header.endsWith('WEBP') : header.startsWith('\xff\xd8\xff');
      if (!valid) throw new Error('Invalid header');
      detail = ext.toUpperCase() + ' · ' + file.size.toLocaleString('en-US') + ' bytes';
    } else {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(data);
      if (text.includes('\0')) throw new Error('Binary content');
      let lines = 1, breaks = 0, characters = 0;
      let previous = '';
      for (const char of text) {
        characters++;
        if (char === '\r' || char === '\n') {
          if (char !== '\n' || previous !== '\r') breaks++;
        } else {
          lines += breaks;
          breaks = 0;
        }
        previous = char;
      }
      detail = lines + (lines === 1 ? ' line' : ' lines') + ' · ' + characters + ' characters';
    }
    summaries.push(file.name.replace(/\p{C}/gu, '').slice(0, 80) + ' · ' + detail);
  }
  return summaries.join('\n');
}
