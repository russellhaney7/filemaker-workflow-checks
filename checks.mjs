// All records are synthetic. No database, AI provider or credentials are required.
export function releaseOrder(source, saved, imported) {
  if (source.store !== saved.store || source.order !== saved.order)
    return { action: 'hold', issues: ['Wrong store or order'] };
  const actual = new Map(saved.items.map((item) => [item.id, item]));
  const issues = [];
  if (actual.size !== saved.items.length) issues.push('Repeated line ID');
  const expected = new Set();
  for (const line of source.items) {
    if (expected.has(line.id)) issues.push('Repeated source ID ' + line.id);
    expected.add(line.id);
    const copy = actual.get(line.id);
    if (!copy) {
      issues.push('Missing line ' + line.id);
      continue;
    }
    if (copy.sku !== line.sku || copy.qty !== line.qty)
      issues.push('Check SKU and quantity on ' + line.id);
  }
  for (const id of actual.keys()) if (!expected.has(id)) issues.push('Extra line ' + id);
  if (issues.length || !expected.size)
    return { action: 'hold', issues: issues.length ? issues : ['Empty order'] };
  const key = JSON.stringify([source.store, source.order]);
  const signature = JSON.stringify(
    source.items.map((x) => [x.id, x.sku, x.qty]).sort((a, b) => a[0].localeCompare(b[0])),
  );
  if (imported.has(key))
    return imported.get(key) === signature
      ? { action: 'reuse', issues: [] }
      : { action: 'hold', issues: ['Order changed since last receipt'] };
  imported.set(key, signature);
  return { action: 'record', issues: [] };
}

export function routeMessage(subject, openJobs) {
  const job = /^\[JOB\] ([0-9]+)(?=\s|$)/.exec(subject)?.[1];
  if (!job) return 'skip';
  return openJobs.has(job) ? 'append' : 'create';
}

// A fictional policy exercise. These decisions do not alter any account balances.
export function flags(invoices) {
  return invoices.filter((x) => !x.paid && x.days > 30).map((x) => x.id);
}

// Only previously computed issues may reach the writer of a draft.
// An AI system could propose wording here. It has no release or write permission.
export function reviewSummary(issues, proposed) {
  return { action: 'review', issues: [...issues], draft: proposed.trim() };
}
