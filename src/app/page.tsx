import type { Metadata } from 'next';
import { SirPortrait } from '@/components/SirPortrait';
import { SymbolIcon } from '@/components/Symbol';
import Link from 'next/link';
import { DashboardPreview } from '@/components/DashboardPreview';
import styles from './home.module.css';

export const metadata: Metadata = {
  title: 'Sir · Your digital butler for local workflows',
  openGraph: {
    images: [{ url: '/artwork/social.jpg', width: 1200, height: 630, alt: 'Meet Sir, your digital butler for local workflows.' }],
  },
  description: 'Install the free Sir workflow runner and see a preview of voice, agent delegation and automated follow-up on your own computer.',
};

const features = [
  {
    label: '01 / Registry', image: 'workflow', title: 'Start with a workflow.',
    copy: 'Find a script for a job you repeat. Inspect its YAML, check the permissions it needs and install the revision you reviewed.',
    href: '/workflows', link: 'Browse workflows',
  },
  {
    label: '02 / Local', image: 'terminal', title: 'Keep the work on your machine.',
    copy: 'Run scripts from the command line without a hosted account. A deterministic workflow can finish without a single AI request.',
    href: '/docs/QUICKSTART', link: 'Run your first workflow',
  },
  {
    label: '03 / Gateway', image: 'remote', title: 'Check in from anywhere.',
    copy: 'Sir Remote is the hosted gateway. Its invite-only pilot shows paired computers and the outcomes of workflows you choose to share. Paid access is planned after the pilot.',
    href: '/remote', link: 'Compare local and remote',
  },
] as const;

export default function Home() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="headline">
        <div>
          <div className={styles.label}><i /> Local workspace preview</div>
          <h1 id="headline">Meet Sir.<br /><em>Your digital <br />butler.</em></h1>
          <p>Talk or type to one assistant. Sir finds a workflow, hands tasks to your agents and brings back the results.</p>
          <div className={styles.links}>
            <Link href="/docs/QUICKSTART" className={styles.primary}>Install Sir for free <span aria-hidden="true">↗</span></Link>
            <Link href="#demo" className={styles.secondary}><SymbolIcon name="play" /> Try the demo</Link>
          </div>
          <small>The free CLI runs workflows on Linux and macOS. Voice and agent delegation are in preview.</small>
        </div>
        <div className={styles.portrait}>
          <SirPortrait priority />
          <a href="#demo"><span className={styles.signal} aria-hidden="true"><i /><i /><i /><i /><i /></span>“Sir, what needs my attention today?”</a>
        </div>
      </section>

      <DashboardPreview />

      <section id="features" className={styles.features} aria-labelledby="available">
        <div className={styles.label}>Available now</div>
        <h2 id="available">Local workflows, at your service.</h2>
        {features.map(({ image, label, title, copy, link, href }) => (
          <article key={label} className={styles.feature}>
            <span className="tile-symbol"><SymbolIcon name={image} /></span>
            <div className={styles.label}>{label}</div>
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
              <Link href={href}>{link} <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        ))}
      </section>
      <section className={styles.closing}>
        <div>
          <h2>Preview a run.</h2>
          <p>Check the steps before Sir runs your installed workflow.</p>
          <code>sir run release-notes --dry-run --input=base=HEAD~1</code>
        </div>
        <Link href="/docs/QUICKSTART" className={styles.secondary}>Installation guide <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
