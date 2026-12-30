import test from 'node:test';
import assert from 'node:assert/strict';
import { releaseOrder, routeMessage, flags, reviewSummary } from './checks.mjs';
const navy = { id: '1', sku: 'NAVY', qty: 3 };
const gold = { id: '2', sku: 'GOLD', qty: 2 };
const order = { store: 'A', order: '417', items: [navy, gold] };
for (const [name, items] of [
  ['missing line', [navy]],
  [
    'same total, wrong colors',
    [
      { ...navy, qty: 2 },
      { ...gold, qty: 3 },
    ],
  ],
  ['duplicate line', [navy, navy, gold]],
  ['extra line', [navy, gold, { id: '3', sku: 'LIME', qty: 1 }]],
  ['changed SKU', [navy, { ...gold, sku: 'GREEN' }]],
])
  test(name, () => {
    const receipts = new Map();
    assert.equal(releaseOrder(order, { ...order, items }, receipts).action, 'hold');
    assert.equal(receipts.size, 0);
  });
test('a reordered repeat reuses the receipt', () => {
  const receipts = new Map();
  const swap = { ...order, items: [gold, navy] };
  assert.equal(releaseOrder(order, order, receipts).action, 'record');
  assert.equal(releaseOrder(swap, order, receipts).action, 'reuse');
  assert.equal(receipts.size, 1);
});
test('the same order number at a second store stays independent', () => {
  const receipts = new Map();
  const b = { ...order, store: 'B' };
  assert.equal(releaseOrder(order, b, receipts).action, 'hold');
  for (const sample of [order, b])
    assert.equal(releaseOrder(sample, sample, receipts).action, 'record');
  assert.equal(receipts.size, 2);
});
test('changed repeat waits for the owner', () => {
  const receipts = new Map();
  releaseOrder(order, order, receipts);
  const changed = { ...order, items: [navy] };
  assert.equal(releaseOrder(changed, changed, receipts).action, 'hold');
});
for (const [subject, result] of [
  ['Revised proof for 205', 'skip'],
  ['[JOB] 205 proof', 'append'],
  ['[JOB] 206', 'create'],
  ['[JOB] 205x', 'skip'],
])
  test(subject, () => assert.equal(routeMessage(subject, new Set(['205'])), result));
test('30 days is outside the rule and paid invoices stay untouched', () => {
  const values = [
    { id: 'A', days: 30, paid: false },
    { id: 'B', days: 31, paid: false },
    { id: 'C', days: 45, paid: true },
  ];
  const before = structuredClone(values);
  assert.deepEqual(flags(values), ['B']);
  assert.deepEqual(values, before);
});
test('an inaccurate draft cannot clear a hold', () => {
  const saved = { ...order, items: [navy] };
  const receipt = releaseOrder(order, saved, new Map());
  const draft = reviewSummary(receipt.issues, 'Everything matches.');
  assert.equal(draft.action, 'review');
  assert.equal(receipt.action, 'hold');
  assert.equal(draft.issues.length, 1);
});
