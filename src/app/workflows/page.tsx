import { WorkflowSearch, type Piece } from '@/components/WorkflowSearch';
import type { Metadata } from 'next';
import Link from 'next/link';
import registry from '@/content/workflows.json';

export const metadata: Metadata = {
  title: 'Sir Registry | sir.sh',
  description: 'Browse Sir workflows, local agent integrations and widget presets.',
};

export default function WorkflowsPage() {
  return (
    <div className="content-page max-w-6xl mx-auto px-4 sm:px-6">
      <header className="mb-8 pb-6 border-b content-rule">
        <h1>Sir Registry</h1>
        <p className="content-muted mt-3">
          Find workflows, agent integrations and widget presets. Review the source, then install from the registry in Sir.
        </p>
        <nav aria-label="Registry resources" className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/docs/QUICKSTART" className="content-link">Quick start</Link>
          <a href={`${registry.source}/blob/${registry.revision}/README.md#install-a-pinned-workflow`} className="content-link">
            Installation instructions
          </a>
          <a href={registry.source + '/blob/main/PIECES.md'} className="content-link">Build and submit a piece</a>
          <Link href="/api/workflows" className="content-link">JSON API</Link>
          <a href={`${registry.source}/tree/${registry.revision}`} className="content-link">
            GitHub revision {registry.revision.slice(0, 7)}
          </a>
        </nav>
      </header>

      <WorkflowSearch workflows={registry.workflows} pieces={('pieces' in registry ? registry.pieces : []) as Piece[]} />
    </div>
  );
}
