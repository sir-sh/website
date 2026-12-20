'use client';

import { useEffect, useRef, useState } from 'react';
import { SirPortrait } from './SirPortrait';
import { SymbolIcon } from './Symbol';
import type registry from '@/content/workflows.json';

type Workflows = typeof registry.workflows;

export type Piece = {
  kind: string; id: string; title: string; description: string; version: number;
  path: string; sourceUrl: string; downloadUrl: string; manifest: string;
};

function InstallCommand({ name, status, onCopy }: { name: string; status: string; onCopy: (name: string, command: string) => void }) {
  const command = 'sir piece install ' + name;
  return (
    <div>
      <div className="registry-command">
        <code className="select-all">{command}</code>
        <button data-wave type="button" onClick={() => onCopy(name, command)} aria-label={'Copy install command for ' + name}>
          <SymbolIcon name={status === 'Copied' ? 'check' : 'copy'} />
        </button>
      </div>
      <span className="text-sm content-muted" role="status">{status}</span>
    </div>
  );
}

export function WorkflowSearch({ workflows, pieces, children }: { children: React.ReactNode; workflows: Workflows; pieces: Piece[] }) {
  const [searching, setSearching] = useState(false);
  const [kind, setKind] = useState('all');
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState<{ name: string; text: string }>();
  const attempt = useRef(0);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(undefined), 2500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy(name: string, command: string) {
    const id = ++attempt.current;
    setFeedback(undefined);
    try {
      await navigator.clipboard.writeText(command);
      if (attempt.current === id) setFeedback({ name, text: 'Copied' });
    } catch {
      if (attempt.current === id) setFeedback({ name, text: 'Select the command to copy it manually.' });
    }
  }

  const words = query.toLowerCase().trim().split(/\s+/);
  const entries = [
    ...pieces.map(p => ({ ...p, name: p.kind + '/' + p.id, preview: p.manifest, format: 'JSON', guideUrl: null })),
    ...workflows.map(w => ({ ...w, kind: 'workflow', preview: w.yaml, format: 'YAML', version: null })),
  ];
  const matches = entries.filter(({ kind: type, name, title, description }) => {
    if (kind !== 'all' && type !== kind) return false;
    const text = [type, name, title, description].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });

  return (
    <>
      <header className="section-lead registry-lead">
        {children}
        <SirPortrait priority phase={searching ? 'listening' : query || kind !== 'all' ? 'result' : 'idle'} />
      </header>
      <label className="sr-only" htmlFor="find-workflow">Search the registry</label>
      <div className="registry-query">
        <SymbolIcon name="search" />
        <input id="find-workflow" type="search" onFocus={() => setSearching(true)} onBlur={() => setSearching(false)} value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Search the registry" />
        {query && <button type="button" className="content-link cursor-pointer" onClick={() => setQuery('')}>Clear</button>}
      </div>
      <div className="registry-tools">
        <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
          {['all', 'workflow', 'integration', 'widget'].map(type => (
            <button key={type} type="button" aria-pressed={kind === type} onClick={() => setKind(type)}>
              {type === 'all' ? 'All' : type[0].toUpperCase() + type.slice(1) + 's'}
            </button>
          ))}
        </div>
        <p className="text-sm content-muted" role="status">
          {matches.length ? `${matches.length} of ${entries.length} entries` : 'No matches. Try fewer words or clear the search.'}
        </p>
      </div>
      {matches.some(entry => entry.version) && (
        <p className="mb-4 text-sm content-muted">Piece installs require the <a className="content-link" href="https://github.com/sir-sh/cli#registry-pieces-and-local-coding-agents">development CLI</a>.</p>
      )}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 items-start">
        {matches.map(entry => (
          <li id={entry.name} key={entry.path} className="content-card registry-entry">
            <div className="flex items-center gap-3">
              <span className={'tile-symbol ' + entry.kind}>
                <SymbolIcon name={entry.kind === 'integration' ? 'integration' : entry.kind === 'widget' ? 'widget' : 'workflow'} />
              </span>
              <div className="min-w-0">
                <h2>{entry.title}</h2>
                <p className="text-sm content-muted capitalize">{entry.kind}{entry.version && ' · v' + entry.version}</p>
              </div>
            </div>
            <p className="my-4 content-muted text-[.94rem]">{entry.description}</p>
            {entry.version ? <InstallCommand name={entry.name} onCopy={copy} status={feedback?.name === entry.name ? feedback.text : ''} /> : <code className="text-sm">{entry.name}</code>}
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {entry.guideUrl && <a href={entry.guideUrl} className="content-link">Workflow guide</a>}
              <a href={entry.sourceUrl} className="content-link">View on GitHub</a>
              <a href={entry.downloadUrl} className="content-link">Raw {entry.format}</a>
            </div>
            <details>
              <summary>Preview {entry.format}</summary>
              <pre className="mt-3 overflow-x-auto rounded-lg p-3 text-xs bg-[#020919]"><code>{entry.preview}</code></pre>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
