import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHANGED_EVENT, createSync, samePlace } from '../src/lib/sync.js';

/** A fake bridge: every module created on it shares one page. */
function page() {
  const handlers = [];
  const sent = [];
  return {
    sent,
    transport: {
      emit: async (name, payload) => {
        sent.push({ name, payload });
        for (const h of handlers) if (h.name === name) h.cb(payload);
      },
      on: async (name, cb) => {
        handlers.push({ name, cb });
        return { unsubscribe: () => {} };
      },
    },
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

test('a change in the panel reaches the sidebar over bridge events', async () => {
  const p = page();
  const panel = createSync(p.transport, 'panel');
  const sidebar = createSync(p.transport, 'sidebar');
  const seen = [];
  sidebar.listen((change) => seen.push(change));
  await settle();
  panel.announce({ panel: { issueKey: 'PAY-11' } });
  await settle();
  assert.equal(p.sent[0].name, CHANGED_EVENT);
  assert.equal(seen.length, 1);
  assert.equal(seen[0].panel.issueKey, 'PAY-11');
});

test('a module never handles its own bridge echo, and the announcer skips itself', async () => {
  const p = page();
  const panel = createSync(p.transport, 'panel');
  const guideSeen = [];
  const appSeen = [];
  const guide = panel.listen((change) => guideSeen.push(change));
  panel.listen((change) => appSeen.push(change));
  await settle();
  panel.announce({ guide: { enabled: true } }, guide.id);
  await settle();
  assert.equal(guideSeen.length, 0, 'the guide that announced does not hear itself');
  assert.equal(appSeen.length, 1, 'other listeners in the module hear it once, not again from the echo');
});

test('remote-only listeners ignore changes made in their own module', async () => {
  const p = page();
  const panel = createSync(p.transport, 'panel');
  const sidebar = createSync(p.transport, 'sidebar');
  const panelApp = [];
  panel.listen((change) => panelApp.push(change), { remoteOnly: true });
  await settle();
  panel.announce({ panel: { issueKey: 'PAY-11' } });
  sidebar.announce({ panel: { issueKey: 'PAY-11' } });
  await settle();
  assert.equal(panelApp.length, 1);
});

test('an unsubscribed listener hears nothing, and a broken one does not stop the rest', async () => {
  const p = page();
  const a = createSync(p.transport, 'a');
  const b = createSync(p.transport, 'b');
  const seen = [];
  b.listen(() => {
    throw new Error('broken');
  });
  const sub = b.listen((change) => seen.push(change));
  b.listen((change) => seen.push(change));
  await settle();
  sub.unsubscribe();
  a.announce({ x: 1 });
  await settle();
  assert.equal(seen.length, 1);
});

test('works with no bridge (tests, old hosts): local listeners only', () => {
  const s = createSync(null, 'solo');
  const seen = [];
  s.listen((change) => seen.push(change));
  s.announce({ x: 1 });
  assert.equal(seen.length, 1);
});

test('a guide answer is reused only for the same place', () => {
  assert.equal(samePlace({ kind: 'issue', issueKey: 'PAY-11' }, { kind: 'issue', issueKey: 'PAY-11' }), true);
  assert.equal(samePlace({ kind: 'issue', issueKey: 'PAY-11' }, { kind: 'issue', issueKey: 'PAY-10' }), false);
  assert.equal(samePlace({ kind: 'page', pageId: 5 }, { kind: 'page', pageId: '5' }), true);
  assert.equal(samePlace({ kind: 'project' }, { kind: 'issue', issueKey: 'PAY-11' }), false);
  assert.equal(samePlace(null, { kind: 'project' }), false);
});
