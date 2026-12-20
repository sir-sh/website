// Public demo only. A turn selects local fixtures and never invokes the CLI or a provider.
export const titles = {
  earnings: 'Stripe earnings', calendar: 'Calendar', inbox: 'Inbox', workflows: 'Workflow runs',
  agents: 'Agent team', release: 'Release notes', devices: 'Remote devices', registry: 'Registry',
  image: 'Image creation', vault: 'Vault', github: 'GitHub', routine: 'Daily briefing',
};

export type Widget = keyof typeof titles;
export const sales = {
  today: { label: 'Today', points: [95, 120, 176, 168, 173, 110], labels: ['8a','10a','12p','2p','4p','6p'] },
  week: { label: 'This week', points: [630, 780, 690, 850, 728, 760, 842], labels: ['M','T','W','T','F','S','S'] },
  previous: { label: 'Last week', points: [560, 610, 700, 740, 670, 690, 740], labels: ['M','T','W','T','F','S','S'] },
  month: { label: 'This month', points: [3990, 4250, 4710, 5280], labels: ['W1','W2','W3','W4'] },
};
export type Period = keyof typeof sales;
export const dollars = (amount: number) => '$' + amount.toLocaleString('en-US');
export const total = (period: Period) => sales[period].points.reduce((sum, n) => sum + n, 0);
export const gain = total('week') - total('previous');
export const percent = Math.round(gain / total('previous') * 100);

export type Demo = {
  widgets: Widget[];
  topic?: Widget;
  offer?: 'retry' | 'draft' | 'schedule' | 'image';
  period: Period;
  imageTurn: number;
  fixed: boolean;
  scheduled: boolean;
  drafted: boolean;
  answer: string;
  suggestions: string[];
};

export const start: Demo = {
  widgets: [], period: 'week', imageTurn: 0, fixed: false, scheduled: false, drafted: false,
  answer: 'What can I show you?',
  suggestions: ['Show Stripe earnings', 'Give me a briefing', 'Check my workflows', 'Create an image'],
};

function describe(topic: Widget, state: Demo): [string, string[]] {
  switch (topic) {
    case 'earnings': {
      const amount = dollars(total(state.period));
      const extra = state.period === 'week' ? ' That’s ' + dollars(gain) + ' more than last week.' : '';
      return ['Stripe brought in ' + amount + ' ' + sales[state.period].label.toLowerCase() + '.' + extra,
        [state.period === 'week' ? 'Compare both weeks' : 'This week', 'Add my calendar', 'Schedule a briefing']];
    }
    case 'image': return ['This is sample artwork from Sir’s collection. Want to see another?', ['Another image', 'Show my agents', 'Hide image']];
    case 'calendar': return ['Your next meeting is a design review at 10. You have 90 minutes free before lunch.', ['Add my inbox', 'What’s next?', 'Show my agents']];
    case 'inbox': return ['Two unread messages. Mia needs your feedback before the design review.', ['Add my calendar', 'Show GitHub', 'Check workflows']];
    case 'workflows': return state.fixed
      ? ['All three workflows passed. The test runner is back in place.', ['Show GitHub', 'Draft release notes', 'View registry']]
      : ['Two workflows passed. The release check needs attention. Want me to retry it?', ['Why did it fail?', 'Retry it', 'Show my agents']];
    case 'agents': return ['Scout checks the changes, Editor prepares the draft and Reviewer checks it. Want to see them work on release notes?', ['Draft release notes', 'Show GitHub', 'Add workflows']];
    case 'release': return [state.drafted ? 'Scout found two fixes and a faster startup. Editor has a draft ready for you. Nothing was published.' : 'I can delegate the release notes to the team. Shall I draft them?', [state.drafted ? 'Show GitHub' : 'Draft release notes', 'Show my agents', 'Check workflows']];
    case 'devices': return ['Your studio Mac is online with 26 gigabytes free. The gateway lets you check on it from your phone.', ['Show workflows', 'Add GitHub', 'How does the vault work?']];
    case 'registry': return ['The registry has reusable workflows, integrations and widgets. I can show you a release check or a Stripe chart.', ['Show workflows', 'Show Stripe earnings', 'Show agents']];
    case 'vault': return ['The vault gives a workflow access to the connection it needs. In this demo all connections are imaginary.', ['View registry', 'Show my devices', 'Show Stripe earnings']];
    case 'github': return [state.fixed ? 'Both pull requests are ready for review.' : 'You have two open pull requests. The release check is blocking one of them.', ['Check workflows', 'Draft release notes', 'Add my calendar']];
    case 'routine': return [state.scheduled ? 'Your demo briefing is set for 8 each morning. It lasts only for this visit.' : 'I can add a daily 8 AM briefing to this demo. Shall I?', [state.scheduled ? 'Cancel briefing' : 'Schedule a briefing', 'Show my calendar', 'Show workflows']];
  }
}

const patterns: [Widget, RegExp][] = [
  ['image', /\b(images?|artwork|drawings?|paintings?|pictures?|photos?|photographs?|illustrations?|wallpapers?|posters?|portraits?|logos?|banners?|thumbnails?|icons?|png)\b/],
  ['earnings', /\b(stripe|dollars?|earnings?|earns?|earned|sales|money|revenue|income|finance|profit|payouts?|payments?|made|did i make|did we make|financial)\b/],
  ['calendar', /\b(calendar|agenda|meetings?|appointments?|events?|schedule|plans?|free time)\b/],
  ['inbox', /\b(emails?|e mails?|mail|inbox|messages?|unread)\b/],
  ['github', /\b(git ?hub|git|prs?|pull requests?|repositories|repos?|commits?|code changes?)\b/],
  ['workflows', /\b(work ?flows?|checks|release check|runs|failures?|failed|failing|attention|errors?|jobs?|automations?)\b/],
  ['agents', /\b(agents?|team|delegat\w*|codex|claude|scout|editor|reviewer)\b/],
  ['release', /\b(release notes?|changelog|draft)\b/],
  ['devices', /\b(gateway|remote|devices?|laptop|computer|phone|mac|disk|storage|space)\b/],
  ['registry', /\b(registry|integrations?|plugins?|pieces|catalog)\b/],
  ['vault', /\b(vault|secrets?|credentials?|passwords?)\b/],
  ['routine', /\b(routines?|briefing)\b/],
];

export function dismiss(previous: Demo, ids: Widget[]): Demo {
  const widgets = previous.widgets.filter(id => !ids.includes(id));
  if (previous.offer && previous.topic && widgets.includes(previous.topic)) return { ...previous, widgets };
  return {
    ...previous, widgets, topic: widgets[0], offer: undefined,
    answer: widgets.length ? 'Here’s your updated view.' : start.answer,
    suggestions: start.suggestions,
  };
}

function normalize(message: string) {
  return message.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(?:hey )?sir /, '');
}

// Announce only the work selected for this turn, never retained dashboard tiles.
export function respond(previous: Demo, message: string, onWork?: (ids: Widget[]) => void): Demo {
  const q = normalize(message);
  const state: Demo = { ...previous, offer: undefined };
  const reply = (answer: string, suggestions = start.suggestions): Demo => ({ ...state, answer, suggestions });
  const show = (ids: Widget[], keep = false) => {
    onWork?.([...new Set(ids)].slice(0, 4));
    state.widgets = Array.from(new Set([...ids, ...(keep ? state.widgets : [])])).slice(0, 4);
    state.topic = ids[0];
  };
  if (/^(reset|start over|restart)( demo)?$/.test(q)) return start;
  if (/\b(hide (all |my |the )?widgets|clear (the )?(screen|dashboard|widgets)|focus mode|just sir)\b/.test(q)) {
    show([]);
    return reply('I’ve put the widgets away. What’s next?');
  }
  const add = /\b(add|alongside|also|next to|as well|beside|keep|include|too)\b/.test(q);
  const yes = /^(yes|sure|please|go ahead|do it|ok|okay)( please| do it)?$/.test(q);
  if (yes && previous.offer) {
    const commands = { retry: 'Retry the failed check', draft: 'Draft release notes', schedule: 'Schedule a briefing', image: 'Another image' };
    return respond(state, commands[previous.offer], onWork);
  }
  const matches = patterns.filter(([, pattern]) => pattern.test(q)).map(([id]) => id);
  const art = /\b(images?|artwork|drawings?|paintings?|pictures?|photos?|photographs?|illustrations?|wallpapers?|posters?|portraits?|logos?|banners?|thumbnails?|icons?|png)(?:$| and\b| [0-9])/;
  const command = message.replace(/^\s*(?:hey\s+)?sir\b[,:]?\s*/i, '')
    .split(/\n|:(?![0-9])/, 1)[0].split(/[,—–]| - /)
    .reduce((head, part) => art.test(head.trim().toLowerCase()) ? head : head + ' ' + part, '');
  const request = normalize(command)
    .replace(/^(?:please )?(?:(?:can|could|would|will) you )?(?:please )?/, '');
  const draw = /^(draw(?! (attention|comparisons?|conclusions?|from|on|up)\b)|paint|illustrate(?! (how|why|what)\b)|sketch(?! (out|a plan)\b))\b/.test(request);
  // Match the object of the request, allowing arbitrary style adjectives.
  const subject = request.match(/^(?:create|generate|regenerate|render|design|make|show|add|another|one more) (.+)$/)?.[1];
  const object = subject?.split(/ (?:of|for|with|in|to|from|like|showing|featuring|that|using|please|as|at|based|about|depicting|saying|reading|titled|named|sized|where|which|called|containing|including|inspired|displaying)\b/, 1)[0];
  const technical = /\b(docker|dockerfile|container|oci|ami|vm|disk|machine|podman|sure|workflow|release notes|script|function|component|check|validate|validating)\b/;
  const dataRequest = matches.some(id => id !== 'image') && !matches.includes('image') &&
    /\b(charts?|graphs?|comparisons?|stats|metrics|earnings|revenue|sales|status|reports?|my|our)\b/.test(request);
  const containerBuild = /\b(?:from|using|with) (?:\w+ )*(?:dockerfile|containerfile|docker|podman)\b/.test(request);
  const generate = (draw && !dataRequest) || (!!object && art.test(object) && !containerBuild && !technical.test(object)) ||
    (art.test(request) && !request.includes(' ')) || /^(show me )?image creation$/.test(request);
  const action = generate ? q.split(/\b(?:that says|saying|captioned|titled|reading)\b/, 1)[0] : q;
  if (/\b(send|publish|merge|delete|pay|transfer|deploy|buy|purchase)\b/.test(action))
    return reply('I can only demonstrate features with sample data. I can show a draft or walk you through a workflow.', ['Draft release notes', 'Show workflows', 'View registry']);

  if (!generate && /\b(remove|hide|close|dismiss)\b/.test(q)) {
    const remove = matches.length ? matches : previous.topic ? [previous.topic] : [];
    return dismiss(previous, remove);
  }
  const another = previous.topic === 'image' &&
    /^(?:another(?: one)?|regenerate|retry|rerun|re run|try again|one more|next one)(?: (?:it|that|(?:the |this |that )?(?:image|picture|photo|artwork)))?(?: please)?$/.test(request);
  if (another || generate) {
    state.offer = 'image';
    state.imageTurn++;
    show(['image'], add);
    return reply(...describe('image', state));
  }
  if (/\b(who are you|what (can you|do you|is sir)|how (can you|does (sir|this))|features|help|show me around)\b/.test(q)) {
    return reply('I’m Sir, your digital butler. Try a morning briefing, ask me to compare Stripe sales, or have my agents draft release notes.', ['Give me a briefing', 'Compare Stripe sales', 'Draft release notes']);
  }
  if (matches.includes('image')) matches.splice(matches.indexOf('image'), 1);
  if (/\b(briefing|routine|daily report)\b/.test(q) && /\b(schedule|set|every|automate|cancel|stop)\b/.test(q)) {
    state.scheduled = !/\b(cancel|stop)\b/.test(q);
    show(['routine'], true);
    if (!state.scheduled) return reply('I’ve switched off the demo briefing.', ['Schedule a briefing', 'Show my calendar']);
    return reply(...describe('routine', state));
  }
  if (/\b(brief( me|ing)?|overview|my day|good morning|start my day|today s overview)\b/.test(q)) {
    show(['calendar','inbox','workflows']);
    return reply('Design review is at 10. Mia is waiting for feedback.' + (state.fixed ? ' All checks passed.' : ' One release check failed.'),
      [state.fixed ? 'Show GitHub' : 'Retry the failed check', 'Add Stripe earnings', 'Schedule a briefing']);
  }
  if (/\b(retry|rerun|re run|try again|fix it|fix the check|fix that)\b/.test(q)) {
    state.fixed = true;
    show(['workflows'], true);
    return reply('I restored the missing test runner in the demo and reran the release check. All three passed.', ['Show GitHub', 'Draft release notes']);
  }
  if (/\b(why|what went wrong|what happened|details)\b/.test(q) && (matches.includes('workflows') || (!matches.length && state.widgets.includes('workflows')))) {
    show(['workflows'], true);
    if (!state.fixed) state.offer = 'retry';
    return reply('The release check couldn’t find the test runner.' + (state.fixed ? ' The retry passed.' : ' I can restore it and retry the check.'), [state.fixed ? 'Show GitHub' : 'Retry it', 'Show my agents']);
  }
  if (matches.includes('release') || (/\b(delegat\w*|ask the team)\b/.test(q) && /\b(release|notes)\b/.test(q))) {
    state.drafted = true;
    show(['release','agents'], add);
    return reply(...describe('release', state));
  }
  const compare = /\b(compar\w*|versus|vs|difference|both weeks|how much more)\b/.test(q);
  const period: Period = /\b(today|daily|day)\b/.test(q) ? 'today' : /\bmonth(ly)?\b/.test(q) ? 'month' :
    /\b(last|previous) week\b/.test(q) && !compare && !q.includes('this week') ? 'previous' : 'week';
  // The focused widget owns date follow-ups. A secondary chart should not
  // take over a calendar question just because it also understands dates.
  if (!matches.length && state.topic === 'calendar' && !compare && !/\bhow much\b/.test(q)) {
    if (/\b(week|month|year|yesterday|tomorrow)\b/.test(q))
      return reply('I only have today’s sample calendar. Your next meeting is a design review at 10 AM.', ['Add my inbox', 'Give me a briefing']);
    if (/\b(next|when|today)\b/.test(q))
      return reply('Your next event is today’s design review with Mia at 10 AM.', ['Add my inbox', 'Schedule a briefing']);
  }
  if (!matches.length && (compare || /\b(week|weekly|last week|month|monthly|how much)\b/.test(q) ||
      (state.widgets.includes('earnings') && period === 'today'))) matches.push('earnings');
  if (!matches.length && !state.topic && /\b(today|whats next)\b/.test(q)) matches.push('calendar');
  const topic = matches[0] ?? state.topic;
  if (/\b(yesterday|last month|previous month|last year|this year|tomorrow)\b/.test(q) ||
      (topic === 'calendar' && /\b(week|month|year)\b/.test(q))) {
    if (topic === 'earnings') return reply('I only have figures for today, this week, last week and this month.', ['Show earnings today', 'Compare both weeks', 'Show monthly earnings']);
    if (topic === 'calendar') {
      show(['calendar'], add || state.topic === 'calendar');
      return reply('I only have today’s sample calendar. Your next meeting is a design review at 10 AM.', ['Add my inbox', 'Give me a briefing']);
    }
  }
  if (matches.includes('earnings') && /\b(compare|vs|versus)\b/.test(q) && /\b(month|monthly|day|today|daily)\b/.test(q)) {
    return reply('I can compare this week with last week, or show one period at a time.', ['Compare both weeks', 'Show earnings today', 'Show monthly earnings']);
  }
  if (matches.includes('earnings')) {
    state.period = period;
    show(['earnings', ...matches], add || (state.widgets.includes('earnings') && matches.length === 1));
    if (compare) {
      state.period = 'week';
      return reply('This week brought in ' + dollars(total('week')) + ' against ' + dollars(total('previous')) + ' last week. That’s up ' + percent + ' percent.', ['Today only', 'Show monthly earnings', 'Add workflows']);
    }
  } else if (matches.length) {
    show(matches, add);
  } else if (/^(hello|hey|hi|good evening|thanks|thank you)\b/.test(q)) {
    return reply('At your service. Would you like a morning briefing or a look at your earnings?');
  } else {
    return reply('I’m a guided demo. I can show Stripe, your calendar, agents, workflows and more. What would you like to see?', ['Give me a briefing', 'Show agents', 'View registry']);
  }
  if (state.widgets.length > 1 && matches.length > 1)
    return reply('Here are ' + state.widgets.map(id => titles[id]).join(', ') + '.', ['Add workflows', 'Show Stripe earnings', 'Hide widgets']);
  if (state.topic === 'agents') state.offer = 'draft';
  if (state.topic === 'workflows' && !state.fixed) state.offer = 'retry';
  if (state.topic === 'routine' && !state.scheduled) state.offer = 'schedule';
  return state.topic ? reply(...describe(state.topic, state)) : start;
}
