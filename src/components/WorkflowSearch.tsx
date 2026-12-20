'use client';

import { useState } from 'react';
import type registry from '@/content/workflows.json';

type Workflows = typeof registry.workflows;

export function WorkflowSearch({ workflows }: { workflows: Workflows }) {
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = workflows.filter(({ name, title, description }) => {
    const text = [name, title, description].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });

  return (
    <>
      <label className="font-semibold" htmlFor="find-workflow">Find a workflow</label>
      <div className="mt-2 flex gap-3">
        <input id="find-workflow" type="search" className="content-input min-w-0 flex-1 border rounded p-3"
          value={query} onChange={event => setQuery(event.target.value)} placeholder="Try Git, Docker or release notes" />
        <button type="button" className="content-link disabled:opacity-60 cursor-pointer"
          disabled={!query} onClick={() => setQuery('')}>Clear</button>
      </div>
      <p className="my-4 content-muted" role="status">
        {matches.length ? `${matches.length} of ${workflows.length} workflows` : 'No matches. Try fewer words or clear the search.'}
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {matches.map((workflow) => (
          <li id={workflow.name} key={workflow.path} className="content-card rounded-xl border p-5 min-w-0">
            <h2 className="text-xl font-bold">{workflow.title}</h2>
            <code className="text-sm content-muted break-all">{workflow.name}</code>
            {workflow.description && <p className="my-3">{workflow.description}</p>}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {workflow.guideUrl && <a href={workflow.guideUrl} className="content-link">Workflow guide</a>}
              <a href={workflow.sourceUrl} className="content-link">View on GitHub</a>
              <a href={workflow.downloadUrl} className="content-link">Raw YAML</a>
            </div>
            <details className="mt-4 border-t content-rule pt-3">
              <summary className="cursor-pointer w-fit">Preview YAML</summary>
              <pre className="prose mt-2 overflow-x-auto rounded p-3 text-sm"><code>{workflow.yaml}</code></pre>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
