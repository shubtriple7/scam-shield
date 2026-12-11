import assert from 'node:assert/strict';
import test from 'node:test';
import { analyze } from '../src/analysis.js';

test('returns exact evidence for independent verification warnings', () => {
  const text = 'You are under digital arrest. Stay on this call. Transfer money to a safe account.';
  const results = analyze(text);
  assert.deepEqual(results.map(result => result.id), ['authority', 'isolation', 'payment']);
  for (const result of results) {
    assert.equal(text.slice(result.start, result.end), result.evidence);
  }
});

test('leaves a routine pickup reminder unmatched', () => {
  assert.deepEqual(analyze('Your library book is ready for pickup.'), []);
});

test('recognizes an OTP request and an explicit short deadline', () => {
  assert.deepEqual(analyze('Share your OTP within 5 minutes.').map(result => result.id), ['credentials', 'pressure']);
});
