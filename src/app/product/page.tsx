import type { Metadata } from 'next';
import Link from 'next/link';
import styles from '../home.module.css';

export const metadata: Metadata = {
  title: 'What you can run today · Sir',
  description: 'Compare the Sir CLI, the local dashboard, the Remote pilot and the planned voice-first experience.',
};

export default function ProductPage() {
  return (
    <article className="content-page reference-page">
      <div className={styles.label}>Product guide</div>
      <h1 className="my-4">What can I ask Sir to do?</h1>
      <p className="max-w-2xl text-lg">Start with a repeatable job on your computer. Add a hosted connection only if you want to check in while you’re away.</p>
      <div className="prose max-w-3xl">
        <h2>Run a workflow locally</h2>
        <p>Free on Linux and macOS. The <Link href="/docs/QUICKSTART">quickstart</Link> installs the v0.5.0 CLI and walks through a pinned release-notes workflow. Run the preview first. Workflows execute with your account’s permissions.</p>
        <pre><code>sir run release-notes --dry-run --input=base=HEAD~1</code></pre>
        <p>You can also <Link href="/workflows">search the registry</Link> for Git, Docker and file utilities. Each entry links to the source and shows the YAML you’ll be running.</p>
        <h2>Review a request in the dashboard</h2>
        <p>Using <a href="https://github.com/sir-sh/cli/tree/v0.7.0">Sir v0.7.0</a>? Run <code>sir start</code> in your project and open the private address printed in the terminal. Review a workflow, request a run, then approve it in the terminal. Installation and execution are separate decisions.</p>
        <h2>Check on a paired machine</h2>
        <p>The <Link href="/remote">Sir Remote pilot</Link> is invite-only and read-only. You choose the workflows to share. The <Link href="/remote#plans">planned Personal subscription</Link> covers hosted access. Local workflows remain available without a subscription.</p>
        <h2>What’s next for Sir</h2>
        <p>The <a href="https://github.com/sir-sh/cli#open-the-local-dashboard">development branch</a> includes Ask Sir and optional voice input through OpenAI. Provider charges may apply. Voice input is separate from the scripted tour on this website.</p>
        <p>In the proposed Sir OS, you’ll talk to one butler. Sir will look for a workflow first, assign specialist agents to separate workspaces when needed and bring decisions back to you. The planned vault will let approved integrations act without giving agents your credentials.</p>
        <p>Native iOS and Android access through the gateway is planned. The <Link href="/#demo">interactive preview</Link> uses sample tasks and never asks for microphone access.</p>
      </div>
    </article>
  );
}
