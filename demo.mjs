import { releaseOrder, routeMessage, flags, reviewSummary } from './checks.mjs';
const order = {
  store: 'A',
  order: '417',
  items: [
    { id: '1', sku: 'NAVY', qty: 3 },
    { id: '2', sku: 'GOLD', qty: 2 },
  ],
};
const receipts = new Map();
const reversed = { ...order, items: order.items.map((line) => ({ ...line, qty: 5 - line.qty })) };
const problem = releaseOrder(order, reversed, receipts);
console.log('1. Five caps were ordered and five appeared. Can we release the shipment?');
console.log(problem, reviewSummary(problem.issues, 'Check both colors before packing.'));
console.log('After correction', releaseOrder(order, order, receipts));
console.log('Identical delivery', releaseOrder(order, order, receipts));
console.log('2. Which messages belong on the board?');
for (const subject of ['Revised proof for 205', '[JOB] 205 approve proof', '[JOB] 206 quote'])
  console.log(subject, routeMessage(subject, new Set(['205'])));
const sample = [
  { id: 'A', days: 30, paid: false },
  { id: 'B', days: 31, paid: false },
  { id: 'C', days: 45, paid: true },
];
console.log('3. Which unpaid invoice is older than 30 days?');
console.table(sample);
console.log('Expected review list', flags(sample));
