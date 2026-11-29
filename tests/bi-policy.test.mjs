import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../bi-policy.js', import.meta.url), 'utf8');
const sandbox = { globalThis: {} };
vm.runInNewContext(source, sandbox, { filename: 'bi-policy.js' });
const { USERS, RECORDS, QUESTIONS, hasScope, answer, proposedAction } = sandbox.globalThis.DaedoryxBiPolicy;

test('synthetic dataset has six records and two identities with different scopes', () => {
  assert.equal(RECORDS.length, 6);
  assert.equal(Object.keys(USERS).length, 2);
  assert.deepEqual(Array.from(USERS.analyst.scopes), ['revenue']);
  assert.ok(USERS.executive.scopes.includes('customers'));
});

test('executive receives customer detail with citations', () => {
  const out = answer('executive', 'top-customers');
  assert.equal(out.allowed, true);
  assert.ok(out.table.length > 0);
  assert.equal(out.citations.length, RECORDS.length);
});

test('analyst is denied customer detail and receives no rows', () => {
  const out = answer('analyst', 'top-customers');
  assert.equal(out.allowed, false);
  assert.equal(out.table.length, 0);
  assert.equal(out.citations.length, 0);
});

test('analyst can query revenue aggregates', () => {
  const out = answer('analyst', 'revenue-region');
  assert.equal(out.allowed, true);
  assert.ok(out.table.length > 0);
});

test('unknown identity and unknown question fail closed', () => {
  assert.equal(answer('ghost', 'revenue-region').allowed, false);
  assert.equal(answer('executive', 'nope').allowed, false);
});

test('proposed action requires customers scope and stays pending for executive', () => {
  assert.equal(proposedAction('analyst').status, 'DENIED');
  assert.equal(proposedAction('executive').status, 'PENDING_APPROVAL');
});
