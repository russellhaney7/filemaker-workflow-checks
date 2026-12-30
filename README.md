# FileMaker workflow checks

**Five caps ordered. Five saved. Still the wrong shipment.**

Three small JavaScript exercises from [Russell Haney at iRusty](https://irusty.com/#about), a FileMaker developer and AI workflow specialist based in Brunswick, Georgia. The sample records are fictional. Use these examples to agree on expected results before building a workflow in FileMaker.

## Run locally

Use Node.js 22 or later. There are no packages to install.

```sh
node demo.mjs
node --test checks.test.mjs
```

## Three decisions

1. [Can we release this order?](https://irusty.com/case-studies/shopify-filemaker-order-verification#try-it) Check order 417. Three navy caps and two gold caps should arrive. Reverse the colors and compare individual line IDs and quantities. Correct them and repeat the delivery. The existing receipt should be reused.
2. [Does the email belong on the board?](https://irusty.com/case-studies/controlled-email-operations-intake#try-it) Treat the fictional marker and job number as explicit inputs. See how a correction can update an existing task and how ordinary correspondence stays off the board.
3. [Is the proposed rule right?](https://irusty.com/case-studies/verifiable-ai-filemaker-development#try-it) Run the invoice rule on an unpaid record at exactly 30 days, another at 31 days and a paid one at 45 days. Change the comparison to greater than or equal and watch the test catch the boundary mistake.

## Map the tests to FileMaker

| Decision | Record fields | What to read back |
|---|---|---|
| Order | Store, order ID, external line ID, SKU, quantity | One header and each expected line. A retry leaves the count unchanged. |
| Task | Job number, message ID, authorization, task history | One task with a new entry for each eligible unique message. |
| Review | Payment state, age at a fixed cutoff, record ID | The exact set of eligible IDs, with balances unchanged. |

**Where AI belongs.** Compare the source and saved fields first. The example passes a sample draft to a review step. Try a draft that says everything matches when a line is missing. The deterministic hold stays in force. No model runs and no data is sent to a service.

## Workshop checklist

- Write down one correct result, one exception and one repeat.
- Agree on who can approve or reject a suggestion.
- Use a test copy with fictional records. Compare every expected field after reopening it.
- Repeat the input, then inspect record counts and history.
- Document an undo procedure before any real deployment.

These examples use an in-memory map and trusted sample shapes. A real implementation needs access controls, validated inputs, concurrency handling, persistent receipts, authenticated senders and tests in the actual FileMaker environment. The sample tests here are independent of the anonymized [project results](https://irusty.com/case-studies).
