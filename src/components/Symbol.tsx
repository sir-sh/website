const paths = {
  image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17l5-5 4 4 4-6 5 7M10 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  mic: 'M8 6a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6',
  stop: 'M5 5h14v14H5z',
  send: 'M12 20V4m-7 7 7-7 7 7',
  audio: 'M4 9h4l5-5v16l-5-5H4zM16 9a5 5 0 0 1 0 6M19 5a10 10 0 0 1 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  workflow: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 9v5a4 4 0 0 0 4 4h5M9 6h11m-3-3 3 3-3 3',
  integration: 'M8 3v5m8-5v5M5 8h14v2a7 7 0 0 1-14 0ZM12 17v4',
  widget: 'M3 3h7v10H3zM14 3h7v6h-7zM14 13h7v8h-7zM3 17h7v4H3z',
  terminal: 'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
  remote: 'M3 5h14v10H3zM7 19h5m-2-4v4M17 10h4v11h-7v-6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  play: 'M6 3.5v17l14-8.5z',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  check: 'M4 13l5 5L20 6',
};

export function SymbolIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
