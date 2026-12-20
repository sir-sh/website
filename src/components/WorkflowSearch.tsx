'use client';

import { useState } from 'react';
import type registry from '@/content/workflows.json';

type Workflows = typeof registry.workflows;

export type Piece = {
  kind: string; id: string; title: string; description: string; version: number;
  path: string; sourceUrl: string; downloadUrl: string; manifest: string;
};

export function WorkflowSearch({ workflows, pieces }: { workflows: Workflows; pieces: Piece[] }) {
  const [kind, setKind] = useState('all');
  const [query, setQuery] = useState('');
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
      <label className="font-semibold" htmlFor="find-workflow">Search the registry</label>
      <div className="mt-2 flex gap-3">
        <input id="find-workflow" type="search" className="content-input min-w-0 flex-1 border rounded p-3"
          value={query} onChange={event => setQuery(event.target.value)} placeholder="Try Codex, widget or release notes" />
        <button type="button" className="content-link disabled:opacity-60 cursor-pointer"
          disabled={!query} onClick={() => setQuery('')}>Clear</button>
      </div>
      <div role="group" aria-label="Filter by type" className="mt-4 flex flex-wrap gap-2">
        {['all', 'workflow', 'integration', 'widget'].map(type => (
          <button key={type} type="button" aria-pressed={kind === type} onClick={() => setKind(type)}
            className="border rounded-full px-4 py-1 capitalize cursor-pointer aria-pressed:bg-stone-800 aria-pressed:text-white">
            {type === 'all' ? 'All' : type + 's'}
          </button>
        ))}
      </div>
      <p className="my-4 content-muted" role="status">
        {matches.length ? `${matches.length} of ${entries.length} entries` : 'No matches. Try fewer words or clear the search.'}
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {matches.map((workflow) => (
          <li id={workflow.name} key={workflow.path} className="content-card rounded-xl border p-5 min-w-0">
            <h2 className="text-xl font-bold">{workflow.title}</h2>
            <p className="text-sm capitalize">{workflow.kind}{workflow.version && ' · v' + workflow.version}</p>
            <code className="text-sm content-muted break-all">{workflow.name}</code>
            {workflow.description && <p className="my-3">{workflow.description}</p>}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {workflow.guideUrl && <a href={workflow.guideUrl} className="content-link">Workflow guide</a>}
              <a href={workflow.sourceUrl} className="content-link">View on GitHub</a>
              <a href={workflow.downloadUrl} className="content-link">Raw {workflow.format}</a>
            </div>
            {workflow.version && <p className="mt-3"><code>sir piece install {workflow.name}</code></p>}
            <details className="mt-4 border-t content-rule pt-3">
              <summary className="cursor-pointer w-fit">Preview {workflow.format}</summary>
              <pre className="prose mt-2 overflow-x-auto rounded p-3 text-sm"><code>{workflow.preview}</code></pre>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
