import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dismiss, start, respond, total, titles } from '../src/app/demo/dialogue.ts';

test('voice punctuation and follow-ups share the chart and its totals', () => {
  const earnings = respond(start, 'Hey Sir, check this week’s Stripe earnings.');
  assert.deepEqual(earnings.widgets, ['earnings']);
  assert.equal(total('week'), 5280);
  assert.match(earnings.answer, /\$5,280/);
  const comparison = respond(earnings, 'How does that compare with last week?');
  assert.match(comparison.answer, /\$4,710.*12 percent/);
  const today = respond(comparison, 'And today?');
  assert.equal(today.period, 'today');
  assert.match(today.answer, /\$842/);
  const added = respond(today, 'Add my calendar too.');
  assert.deepEqual(added.widgets, ['calendar', 'earnings']);
  assert.equal(added.period, 'today');
  assert.deepEqual(respond(added, 'remove my calendar').widgets, ['earnings']);
  assert.equal(respond(added, 'Hide widgets').widgets.length, 0);
});

test('a simulated retry updates the board, without mutating earlier state', () => {
  const initial = respond(start, 'Give me a briefing');
  assert.deepEqual(initial.widgets, ['calendar','inbox','workflows']);
  const board = respond(initial, 'Add Stripe earnings');
  assert.equal(board.widgets.length, 4);
  const reason = respond(board, 'Why did it fail?');
  assert.match(reason.answer, /test runner/);
  const retry = respond(reason, 'Yes, please!');
  assert.equal(retry.fixed, true);
  assert.match(respond(retry,'show GitHub').answer, /Both/);
  assert.equal(initial.fixed, false);
  assert.equal(respond(retry, 'start over'), start);
});

test('feature selection, delegation and daily briefing are local state', () => {
  for (const [q, id] of [
    ['Check email','inbox'], ['How much disk space is left?', 'devices'], ['Show my workflows','workflows'],
    ['Show pull requests', 'github'], ['Check the vault','vault'], ['Show integrations', 'registry'],
    ['Check my calendar','calendar'], ['Show my team','agents'],
  ]) assert.deepEqual(respond(start,q).widgets, [id]);
  const release = respond(respond(start, 'show me the team'), 'yes');
  assert.deepEqual(release.widgets, ['release','agents']);
  assert.equal(release.drafted, true);
  const routine = respond(release, 'Schedule a briefing');
  assert.equal(routine.scheduled, true);
  assert.equal(respond(routine,'Cancel briefing').scheduled, false);
  assert.equal(respond(release, 'Publish this release').drafted, true);
  assert.match(respond(release, 'Send an email').answer, /sample data/);
});

test('suggested turns stay bounded, with no arbitrary widget content', () => {
  for (const name of Object.values(titles)) {
    const state = respond(start, 'Show me ' + name);
    for (const q of state.suggestions) {
      const next = respond(state, q);
      assert.ok(next.widgets.length <= 4);
      assert.equal(new Set(next.widgets).size, next.widgets.length);
      assert.ok(next.widgets.every(id => Object.hasOwn(titles,id)));
      assert.doesNotMatch(next.answer, /I’m a guided demo/);
    }
  }
  assert.doesNotMatch(respond(start,'<img onload="anything">').answer, /onload/);
});

test('natural phrasing keeps explicit topics and reset semantics', () => {
  const daily = respond(start, 'Show me my daily briefing');
  assert.equal(daily.scheduled, false);
  assert.deepEqual(daily.widgets, ['calendar', 'inbox', 'workflows']);
  assert.match(respond(daily, 'Show calendar details').answer, /meeting/);
  assert.match(respond(daily, 'What meetings do I have tomorrow?').answer, /calendar/);
  assert.equal(respond(daily, 'Hey Sir, start over.'), start);
});

test('unavailable dates never invent results or leave stale proposals', () => {
  for (const q of ['Show my workflows', 'Show my agents']) {
    const calendar = respond(respond(start,q), 'What meetings do I have tomorrow?');
    assert.deepEqual(calendar.widgets, ['calendar']);
    const after = respond(calendar, 'Yes');
    assert.equal(after.fixed, false);
    assert.equal(after.drafted, false);
    assert.deepEqual(after.widgets, ['calendar']);
  }
  const last = respond(start, 'How much last month?');
  assert.match(last.answer, /only have figures/);
  assert.deepEqual(last.widgets, []);
  assert.match(respond(last, 'And last month?').answer, /only have figures/);
});

test('closing a secondary widget preserves the visible question', () => {
  const offer = respond(respond(start, 'Show calendar'), 'Add workflows');
  const remaining = dismiss(offer, ['calendar']);
  assert.equal(remaining.answer, offer.answer);
  assert.equal(respond(remaining, 'Yes').fixed, true);
  assert.equal(respond(respond(offer,'Hide calendar'), 'Yes').fixed, true);
  const closed = dismiss(offer, ['workflows']);
  assert.doesNotMatch(closed.answer, /retry/);
  assert.equal(respond(closed, 'Yes').fixed, false);
});

test('widget summaries and dates stay with the visible calendar', () => {
  const pair = respond(start, 'Show calendar and inbox');
  const calendar = respond(pair, 'Hide inbox');
  assert.deepEqual(calendar.widgets, ['calendar']);
  assert.doesNotMatch(calendar.answer, /inbox/i);
  const date = respond(calendar, 'And last month?');
  assert.match(date.answer, /calendar/);
  assert.deepEqual(date.widgets, ['calendar']);
  assert.match(respond(date, 'How much did we earn last month?').answer, /only have figures/);
});

test('briefing supports earnings questions and keeps related widgets for today', () => {
  const board = respond(start, 'Give me a briefing');
  assert.deepEqual(respond(board, 'And today?').widgets, board.widgets);
  assert.deepEqual(respond(board, 'What about this month?').widgets, board.widgets);
  const earnings = respond(board, 'What did we earn this week?');
  assert.equal(earnings.topic, 'earnings');
  assert.match(earnings.answer, /5,280/);
});

test('date follow-ups use the active calendar even with an earnings chart', () => {
  const calendar = respond(start, 'Show my calendar');
  assert.match(respond(calendar, 'What’s on next week?').answer, /calendar/);
  const both = respond(respond(start,'Show earnings'), 'Add my calendar');
  const next = respond(both,'What’s next today?');
  assert.deepEqual(next.widgets, both.widgets);
  assert.match(next.answer, /design review/);
});

test('a dollar total explicitly selects earnings on a combined dashboard', () => {
  const both = respond(respond(start, 'Show earnings'), 'Add my calendar');
  const next = respond(both, 'What’s the dollar total for today?');
  assert.match(next.answer, /\$842/);
  assert.equal(next.period, 'today');
  assert.deepEqual(next.widgets, ['earnings', 'calendar']);
});

test('activity follows this turn, including confirmed work and cancellations', () => {
  const turns = [];
  const capture = ids => turns.push(ids);
  const sales = respond(start, 'Show Stripe earnings', capture);
  respond(sales, 'Add my calendar', capture);
  respond(sales, 'Hide Stripe earnings', capture);
  respond(sales, 'Send an email', capture);
  respond(start, 'Give me a briefing', capture);
  respond(respond(start, 'Show my agents'), 'Yes', capture);
  assert.deepEqual(turns, [['earnings'], ['calendar'], ['calendar', 'inbox', 'workflows'], ['release', 'agents']]);
});

import { inspectFiles, selectionError } from '../src/app/demo/files.ts';

test('local file previews count lines without exposing document text', async () => {
  const note = new File(['secret\r\nsecond\n'], 'note.md');
  const summary = await inspectFiles([note, new File(['%PDF-1.7'], 'a.pdf')]);
  const spaced = new File(['\n'.repeat(100000) + '🌙\r\n\n'], 'space.txt');
  assert.match(await inspectFiles([spaced]), /100001 lines · 100004 characters/);
  assert.match(summary, /note.md · 2 lines/);
  assert.match(summary, /a.pdf · PDF · 8 bytes/);
  assert.doesNotMatch(summary, /secret/);
  await assert.rejects(inspectFiles([new File(['bad'], 'invalid.jpg')]));
  await assert.rejects(inspectFiles([new File(['a\0b'], 'invalid.txt')]));
  assert.equal(selectionError([note]), '');
  for (const files of [[new File([], 'empty.txt')], [new File(['a'], 'a.exe')], Array(4).fill(note),
    [note, new File([new Uint8Array(1048576)], 'large.txt')]]) assert.ok(selectionError(files));
});

test('sample image turns, follow-ups, cancellation and reset stay in the demo', () => {
  const turns = [];
  const first = respond(start, 'Hey Sir, create an image of a spaceship.', ids => turns.push(ids));
  assert.deepEqual(turns, [['image']]);
  assert.match(first.answer, /sample artwork/);
  assert.equal(first.imageTurn, 1);
  const second = respond(first, 'Another image');
  assert.equal(second.imageTurn, 2);
  assert.equal(respond(second, 'Try again').fixed, false);
  assert.deepEqual(respond(second, 'Hide image').widgets, []);
  assert.deepEqual(respond(first, 'Add calendar').widgets, ['calendar', 'image']);
  assert.deepEqual(respond(start, 'Send an image to Mia').widgets, []);
  for (const prompt of ['Draw a cat in space', 'Draw a laptop', 'Draw a team of superheroes', 'Draw a cat', 'Generate a photo of a cloud', 'Sketch a dog',
    'Make a red, white and blue poster', 'Create a black-and-white photo of a cloud',
    'Create an image, a blue cat', 'Generate an image — a sunset',
    'Create a poster saying Hello World', 'Generate an image sized 1024x1024', 'Generate a picture where a fish is jumping',
    'Create a poster that says Buy Now', 'Create an image like this', 'Generate a test image of a puppy',
    'Generate an image 1024x1024', 'Create an image, 16:9, a blue cat', 'Generate a drawing of a bird',
    'Draw a picture of a help desk', 'Create a poster that says help',
    'Create a 16:9 image of a dog', 'Create an image: cat', 'Create a landscape image of a lake', 'Make a red logo',
    'Generate an image of two people close together']) {
    assert.deepEqual(respond(start, prompt).widgets, ['image']);
  }
  assert.deepEqual(respond(start, 'Draw attention to build errors').widgets, ['workflows']);
  assert.deepEqual(respond(start, 'Create a logo').widgets, ['image']);
  assert.deepEqual(respond(start, 'Create a poster of a GitHub workflow').widgets, ['image']);
  assert.equal(respond(start, 'Draw a chart of my Stripe earnings').topic, 'earnings');
  assert.equal(respond(start, 'Draw a graph of this week’s earnings').topic, 'earnings');
  assert.equal(respond(start, 'Draw comparisons between my earnings this week and last week').topic, 'earnings');
  assert.equal(respond(start, 'Illustrate my Stripe earnings').topic, 'earnings');
  assert.equal(respond(start, 'Illustrate how my earnings changed').topic, 'earnings');
  assert.ok(!respond(start, 'Sketch out a plan for testing our GitHub workflows').widgets.includes('image'));
  assert.equal(respond(start, 'How much did I make from poster sales this month').topic, 'earnings');
  assert.equal(respond(start, 'Generate release notes for the new image upload feature').topic, 'release');
  assert.equal(respond(start, 'Create a workflow to compress images').topic, 'workflows');
  assert.ok(!respond(start, 'Create an image uploader').widgets.includes('image'));
  for (const action of ['After reading my inbox, send a reply', 'Draft release notes titled Update and publish them']) {
    assert.match(respond(start, action).answer, /only demonstrate/);
  }
  for (const prompt of ['Create an image from the existing Dockerfile', 'Create a Docker image for my GitHub workflow', 'Create a Dockerfile and image for my GitHub workflow',
    'Generate an AMI image for my EC2 instance']) {
    assert.ok(!respond(start, prompt).widgets.includes('image'));
  }
  assert.deepEqual(respond(start, 'Check my Docker image workflows').widgets, ['workflows']);
  assert.equal(respond(second, 'Reset'), start);
});
