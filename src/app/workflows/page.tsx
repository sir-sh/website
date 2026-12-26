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
      <WorkflowSearch workflows={registry.workflows} pieces={('pieces' in registry ? registry.pieces : []) as Piece[]}>
        <div>
          <h1>Sir Registry</h1>
          <p className="content-muted mt-3">
            Find workflows, agent integrations and dashboard presets. In Sir, open Edit layout and choose Share via registry
            to export your widgets and sizes. Figures, messages and account details stay local.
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
      </WorkflowSearch>
    </div>
  );
}
