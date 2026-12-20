import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agentKey, evaluateReceiptGate, sameAgent } from '../src/lib/receiptgate.js';
import { nextStep, tourState } from '../src/lib/tour.js';

/*
 * Regressions from the 20 Dec production test (PAY-41): after the agent caught
 * up and a cosmetic edit came in, Done readiness showed "Sample agent built on
 * an old version". The latest receipt per section was picked by MAX(id), and
 * Forge SQL ids are not in insert order, so the older v1 read could win.
 */

const pin = { source_type: 'page', source_id: '7', section_key: 'ref-01', section_title: 'REF-01 Refund window', source_title: 'Checkout spec', content_hash: 'h2', version_label: 'v2' };
const material = { id: 1, source_type: 'page', source_id: '7', section_key: 'ref-01', severity: 'material', status: 'resolved', resolution: 'code-updated', to_hash: 'h2', to_label: 'v2', reviewed_at: 300 };
const cosmetic = { id: 2, source_type: 'page', source_id: '7', section_key: 'ref-01', severity: 'cosmetic', status: 'open', to_hash: 'h3', to_label: 'v3', detected_at: 500 };
const receipt = (id, hash, version, readAt, name = 'Sample agent') => ({ id, source_type: 'page', source_id: '7', section_key: 'ref-01', content_hash: hash, version_label: version, read_at: readAt, reader_kind: 'agent', reader_name: name });

// The pack (v1) got a HIGHER id than the catch-up read (v2), as Forge SQL can hand out.
const pack = receipt(900, 'h1', 'v1', 100);
const catchUp = receipt(50, 'h2', 'v2', 400);

test('a cosmetic edit after the agent caught up never blocks Done', () => {
  const gate = evaluateReceiptGate({ pins: [pin], drift: [material, cosmetic], receipts: [pack, catchUp] });
  assert.equal(gate.status, 'current');
  assert.equal(gate.ready, true);
});

test('the newest read wins by read time, whatever the ids', () => {
  const gate = evaluateReceiptGate({ pins: [pin], drift: [material], receipts: [catchUp, pack] });
  assert.equal(gate.status, 'current');
});

test('picking the latest receipt by MAX(id) is what blocked PAY-41', () => {
  // What the old query handed the gate: only the row with the highest id.
  const gate = evaluateReceiptGate({ pins: [pin], drift: [material, cosmetic], receipts: [pack] });
  assert.equal(gate.status, 'stale');
});

test('a cosmetic edit right after the pack, before any material change, never blocks Done', () => {
  const lockedV1 = { ...pin, content_hash: 'h1', version_label: 'v1' };
  const early = { ...cosmetic, to_hash: 'h1b', to_label: 'v2' };
  const gate = evaluateReceiptGate({ pins: [lockedV1], drift: [early], receipts: [pack] });
  assert.equal(gate.ready, true);
});

test('a cosmetic edit after a resolved cosmetic edit still never blocks Done', () => {
  const firstCosmetic = { ...cosmetic, status: 'resolved', resolution: 'code-updated', to_hash: 'h2', reviewed_at: 450 };
  const lockedV2 = { ...pin };
  const gate = evaluateReceiptGate({ pins: [lockedV2], drift: [firstCosmetic, { ...cosmetic, id: 3, to_hash: 'h4', to_label: 'v4' }], receipts: [pack] });
  assert.equal(gate.ready, true);
});

/*
 * PAY-41 also: the Steward read with one name and verified with another
 * ("Rovo" and the default "Rovo agent"), so verify-lock said "no agent receipt".
 */
test('the names Rovo uses for itself are one agent', () => {
  assert.equal(agentKey('Rovo'), 'rovo');
  assert.equal(agentKey(' rovo  agent '), 'rovo');
  assert.equal(agentKey('Specmoor Steward'), 'rovo');
  assert.equal(sameAgent('Claude Code', 'claude code'), true);
  assert.equal(sameAgent('Claude Code', 'Cursor'), false);
});

test('verify-lock finds the agent whatever name variant it reads and verifies with', () => {
  const lockedV2 = { ...pin };
  const gate = evaluateReceiptGate({ pins: [lockedV2], drift: [material], receipts: [receipt(5, 'h2', 'v2', 400, 'Rovo')], agentName: 'Rovo agent' });
  assert.equal(gate.status, 'current');
  const other = evaluateReceiptGate({ pins: [lockedV2], drift: [material], receipts: [receipt(5, 'h2', 'v2', 400, 'Rovo')], agentName: 'Cursor' });
  assert.equal(other.status, 'no-receipt');
});

test('receipts under two Rovo name variants count as one agent, newest per section', () => {
  const two = { ...pin, section_key: 'ref-02', content_hash: 'k1', section_title: 'REF-02' };
  const receipts = [receipt(1, 'h2', 'v2', 400, 'Rovo agent'), { ...receipt(2, 'k1', 'v1', 100, 'Rovo'), section_key: 'ref-02' }];
  const gate = evaluateReceiptGate({ pins: [pin, two], drift: [material], receipts });
  assert.equal(gate.status, 'current');
});

/* PAY-41: the item reached Done after the agent caught up, but the guide stayed on step 6. */
const ev = (type, at, data = {}) => ({ event_type: type, created_at: at, data: JSON.stringify(data) });

test('the guide never stays on an earlier step once the item is Done', () => {
  const events = [ev('CONTEXT_PACK_ISSUED', 1), ev('DRIFT_DETECTED', 2, { severity: 'material' }), ev('CHANGE_EXPLAINED', 3), ev('DRIFT_RESOLVED', 4, { outcome: 'code-updated' }), ev('LOCK_VERIFIED', 5, { verdict: 'no-receipt' })];
  const state = tourState({ hasSample: true, events, lockStates: ['closed'] });
  assert.equal(state.caughtUp, false);
  assert.equal(nextStep(state), 'proof');
});

test('before Done, catching up still needs a current verify-lock', () => {
  const events = [ev('CONTEXT_PACK_ISSUED', 1), ev('DRIFT_DETECTED', 2, { severity: 'material' }), ev('DRIFT_RESOLVED', 4, { outcome: 'code-updated' }), ev('LOCK_VERIFIED', 5, { verdict: 'no-receipt' })];
  assert.equal(nextStep(tourState({ hasSample: true, events, lockStates: ['active'] })), 'caughtUp');
});

test('the receipt query keeps the newest read per section by read time, not by id', async () => {
  const { newestPerKey } = await import('../src/db/repo.js');
  // Rows as the query returns them: newest read first.
  const rows = [catchUp, pack].map((r) => ({ ...r, issue_key: 'PAY-41' }));
  const kept = newestPerKey(rows, (r) => `${r.issue_key}|${r.section_key}|${r.reader_name}`);
  assert.deepEqual(kept.map((r) => r.version_label), ['v2']);
});
