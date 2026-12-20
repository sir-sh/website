import { dollars, percent, sales, titles, total, type Demo, type Period, type Widget } from './dialogue';
import { AgentAvatar, isAgent } from '@/components/AgentAvatar';
import { SymbolIcon } from '@/components/Symbol';
import { SampleImage } from './SampleImage';
import styles from './demo.module.css';

type Ask = (input: string) => void;

function Earnings({ period, ask }: { period: Period; ask: Ask }) {
  const { labels, points } = sales[period];
  const high = Math.max(...points, ...(period === 'week' ? sales.previous.points : []));
  const path = (data: number[]) => data.map((value, i) =>
    (i ? 'L' : 'M') + (i * 440 / (data.length - 1)) + ',' + (132 - 118 * value / high)).join(' ');
  return <>
    <div className={styles.periods}>
      {(Object.keys(sales) as Period[]).map(id => <button key={id} type="button" aria-pressed={period === id}
        onClick={() => ask('Show earnings ' + sales[id].label.toLowerCase())}>{sales[id].label}</button>)}
    </div>
    <div className={styles.amount}>{dollars(total(period))}</div>
    {period === 'week' && <div className={styles.positive}>↑ {percent}% from {dollars(total('previous'))} last week</div>}
    <svg viewBox="0 0 440 142" className={styles.chart} role="img"
      aria-label={labels.map((label,i) => label + ' ' + dollars(points[i])).join(', ')}>
      <defs><linearGradient id="sales" x2="0" y2="1">
        <stop stopColor="#9565ff" stopOpacity=".55" /><stop offset="1" stopColor="#926aff" stopOpacity=".03" />
      </linearGradient></defs>
      {[30,65,100,135].map(y => <path key={y} d={'M0 ' + y + 'h440'} stroke="#213454" />)}
      {period === 'week' && <path d={path(sales.previous.points)} stroke="#7ab7ff" strokeWidth="2" fill="none" strokeDasharray="4 6" />}
      <path d={path(points) + ' L440 142 L0 142 Z'} fill="url(#sales)" />
      <path d={path(points)} fill="none" stroke="#c699ff" strokeWidth="3" strokeLinejoin="round" />
      {points.map((value,i) => <circle key={i} cx={i * 440 / (points.length - 1)} cy={132 - 118 * value/high}
        r="4" fill="white" stroke="#9860fb" strokeWidth="2"><title>{dollars(value)}</title></circle>)}
    </svg>
    <div className={styles.axis}>{labels.map((label,i) => <span key={i}>{label}</span>)}</div>
  </>;
}

type Content = { rows: string[][]; action: string };
function details(d: Demo): Record<Exclude<Widget,'earnings' | 'image'>, Content> {
  const status = d.fixed ? 'Passed' : 'Failed';
  return {
    calendar: { rows: [['10:00 AM','Design review · Mia'],['10:30 AM','90 min free'],['2:00 PM','Launch planning']], action:'Add my inbox' },
    inbox: { rows: [['Mia','Feedback before 10?'],['Jon','The launch plan is ready']], action:'Add my calendar' },
    workflows: { rows: [['Daily briefing','Passed'],['Disk check','Passed'],['Release check',status]], action: d.fixed ? 'Show GitHub' : 'Retry the failed check' },
    agents: { rows: [['Scout', d.drafted ? '3 changes found' : 'Code review'],['Editor',d.drafted ? 'Draft ready' : 'Writing'],['Reviewer',d.drafted ? 'Checked' : 'Quality checks']], action:d.drafted ? 'Show release notes' : 'Draft release notes' },
    release: { rows: [['Faster','Startup time improved'],['Fixed','Calendar sync'],['Fixed','Missing file previews']], action:'Check workflows' },
    devices: { rows: [['Studio Mac','Online'],['Free space','26 GB'],['Last check','Just now']], action:'Show workflows' },
    registry: { rows: [['Workflow','Release check'],['Integration','Local Codex'],['Widget','Stripe earnings']], action:'Show Stripe earnings' },
    vault: { rows: [['Stripe','Connected'],['GitHub','Read only'],['Workflow logs','Secrets hidden']], action:'Show GitHub' },
    github: { rows: [['#42 · Calendar','Ready'],['#43 · Previews',d.fixed ? 'Ready' : 'Check failed']], action:'Check workflows' },
    routine: { rows: [['Daily · 8 AM',d.scheduled ? 'On' : 'Off'],['Includes','Agenda, inbox, checks']], action:d.scheduled ? 'Cancel briefing' : 'Schedule a briefing' },
  };
}

export function Widgets({ demo, ask, close, preparingImage }: { demo: Demo; preparingImage: boolean; ask: Ask; close: (id: Widget) => void }) {
  const info = details(demo);
  return <section aria-label="Sample widgets" className={styles.widgets} data-count={demo.widgets.length}>
    {demo.widgets.map(id => <article className={styles.card} key={id} data-widget={id}>
      <header>
        <span className={styles.icon}>{id === 'earnings' ? 'S' : <SymbolIcon name={
          id === 'image' ? 'image' : id === 'workflows' || id === 'routine' ? 'workflow' : id === 'devices' ? 'remote' :
          id === 'github' ? 'terminal' : id === 'agents' ? 'integration' : 'widget'} />}</span>
        <h2>{titles[id]}</h2>
        <button type="button" aria-label={'Remove ' + titles[id]} onClick={() => close(id)}>×</button>
      </header>
      {id === 'image' ? <SampleImage key={demo.imageTurn} turn={demo.imageTurn} pending={preparingImage} /> :
        id === 'earnings' ? <Earnings period={demo.period} ask={ask} /> : <>
        <dl>{info[id].rows.map(([label, value], index) => <div key={label + index}>
          <dt>{id === 'agents' && isAgent(label) && <AgentAvatar name={label} />}{label}</dt>
          <dd className={/failed/i.test(value) ? styles.alert : /^(Passed|Online|Ready|On)$/.test(value) ? styles.positive : ''}>{value}</dd>
        </div>)}</dl>
        <button data-wave type="button" className={styles.action} onClick={() => ask(info[id].action)}>{info[id].action} →</button>
      </>}
    </article>)}
  </section>;
}
