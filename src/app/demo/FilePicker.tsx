import { useEffect, useRef, useState } from 'react';
import { Liquid } from 'liquid-gooey';
import { formats, photos } from './files';
import styles from './demo.module.css';

export function FilePicker({ motion, add }: { motion: boolean; add: (files: FileList) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  return <div ref={root} className={styles.picker} data-open={open} onKeyDown={event => {
    if (event.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
  }} onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <input hidden ref={input} type="file" multiple onChange={event => {
      if (event.target.files?.length) add(event.target.files);
      event.target.value = '';
    }} />
    <Liquid className={styles.liquid} fill="#1b54bb" blur={5} contrast={21} filterPadding={200}
      shadow="0 3px 7px rgba(2,6,23,.44)">
      <Liquid.Item radius={20} style={{position:'absolute', left:0, bottom:0, zIndex:2}}>
        <button data-wave={open ? undefined : true} type="button" ref={toggle} aria-label={open ? 'Close attachments' : 'Add attachments'}
          title="Up to 3 files · 1 MiB total" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg>
        </button>
      </Liquid.Item>
      {['Files','Photos'].map((name, index) => (
        <Liquid.Item key={name} radius={20} x={open ? 29 + index * 108 : 0} y={open ? -56 : 0}
          scale={open ? 1 : .38} transition={motion ? 'bouncy' : {duration:0}}
          style={{position:'absolute', bottom:0, left:-29, pointerEvents:open ? 'auto' : 'none'}}>
          <button type="button" className={styles.source} tabIndex={open ? 0 : -1} aria-hidden={!open}
            onClick={() => {
              if (!open || !input.current) return;
              setOpen(false);
              toggle.current?.focus();
              input.current.accept = index ? photos : formats;
              input.current.click();
            }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{index ?
              <><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-4 3 2 4-5 5 6"/></> :
              <path d="M5 3h9l5 5v13H5z M14 3v6h5 M9 13h6 M9 17h4"/>}</svg>{name}
          </button>
        </Liquid.Item>
      ))}
    </Liquid>
  </div>;
}
