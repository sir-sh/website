import { WorkflowSearch, type Piece } from '@/components/WorkflowSearch';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SirPortrait } from '@/components/SirPortrait';
import registry from '@/content/workflows.json';

export const metadata: Metadata = {
  title: 'Sir Registry | sir.sh',
  description: 'Browse Sir workflows, local agent integrations and widget presets.',
};

export default function WorkflowsPage() {
  return (
    <div className="content-page max-w-6xl mx-auto px-4 sm:px-6">
      <header className="section-lead registry-lead">
        <div>
          <h1>Sir Registry</h1>
          <p className="content-muted mt-3">
            Find workflows, agent integrations and widget presets for your local dashboard.
          </p>
          <nav aria-label="Registry resources" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/docs/QUICKSTART" className="content-link">Quick start</Link>
            <a href={`${registry.source}/blob/${registry.revision}/README.md#install-a-pinned-workflow`} className="content-link">
              Install
            </a>
            <a href={registry.source + '/blob/main/PIECES.md'} className="content-link">Submit a piece</a>
            <Link href="/api/workflows" className="content-link">JSON API</Link>
            <a href={`${registry.source}/tree/${registry.revision}`} className="content-link">
              Revision {registry.revision.slice(0, 7)}
            </a>
          </nav>
        </div>
        <SirPortrait priority />
      </header>

      <WorkflowSearch workflows={registry.workflows} pieces={('pieces' in registry ? registry.pieces : []) as Piece[]} />
    </div>
  );
}
