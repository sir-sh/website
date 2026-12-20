import type { Metadata } from 'next';
import Image from 'next/image';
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
    label: '01 / Registry', image: 'registry', title: 'Start with a workflow.',
    copy: 'Find a script for a job you repeat. Inspect its YAML, check the permissions it needs and install the revision you reviewed.',
    href: '/workflows', link: 'Browse workflows',
  },
  {
    label: '02 / Local', image: 'terminal', title: 'Keep the work on your machine.',
    copy: 'Run scripts from the command line without a hosted account. A deterministic workflow can finish without a single AI request.',
    href: '/docs/QUICKSTART', link: 'Run your first workflow',
  },
  {
    label: '03 / Gateway', image: 'microphone', title: 'Check in from anywhere.',
    copy: 'Sir Remote is the hosted gateway. Its invite-only pilot shows paired computers and the outcomes of workflows you choose to share. Paid access is planned after the pilot.',
    href: '/remote', link: 'Compare local and remote',
  },
];

export default function Home() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="headline">
        <div>
          <div className={styles.label}>Sir OS &nbsp; / &nbsp; Product preview</div>
          <h1 id="headline">Meet Sir,<br /><em>your digital butler.</em></h1>
          <p>One conversation for your whole team of agents. See how Sir will turn a spoken request into local workflows and bring the results back to you.</p>
          <div className={styles.links}>
            <Link href="#demo" className={styles.ink}>Try the demo <span aria-hidden="true">↓</span></Link>
            <Link href="/docs/QUICKSTART" className={styles.gold}>Install the free CLI</Link>
          </div>
          <small>Available today for Linux and macOS</small>
        </div>
        <div className={styles.portrait}>
          <Image src="/artwork/sir.webp" width={920} height={920} preload unoptimized
            alt="Sir, a smiling butler in a black bow tie, illustrated in stippled ink" />
        </div>
      </section>

      <DashboardPreview />

      <section id="features" className={styles.features} aria-labelledby="available">
        <div className={styles.label}>Available now</div>
        <h2 id="available">Local workflows, at your service.</h2>
        {features.map(({ image, label, title, copy, link, href }) => (
          <article key={label} className={styles.feature}>
            <Image src={`/artwork/${image}.webp`} alt="" width={300} height={300} unoptimized />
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
          <h2>Start with Sir.</h2>
          <p>Preview an installed workflow before running it.</p>
          <code>sir run release-notes --dry-run --input=base=HEAD~1</code>
        </div>
        <Link href="/docs/QUICKSTART" className={styles.gold}>Installation guide <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
