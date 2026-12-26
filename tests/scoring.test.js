import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreAnswers, rankPaths, pickResults } from '../js/scoring.js';

const order = ['a', 'b', 'c', 'd'];
const qs = [
  {
    id: 'q1',
    options: [
      { id: 'q1a', points: { a: 2 } },
      { id: 'q1b', points: { b: 2, c: 1 } },
    ],
  },
  {
    id: 'q2',
    options: [
      { id: 'q2a', points: { a: 1, c: 1 } },
      { id: 'q2b', points: { d: 2 } },
    ],
  },
];

test('scoreAnswers sums points of chosen options', () => {
  assert.deepEqual(scoreAnswers(qs, { q1: 'q1b', q2: 'q2a' }), { b: 2, c: 2, a: 1 });
});
test('scoreAnswers ignores unanswered and unknown options', () => {
  assert.deepEqual(scoreAnswers(qs, { q1: 'zzz' }), {});
});
test('rankPaths includes zero scores and breaks ties by order', () => {
  assert.deepEqual(rankPaths({ c: 2, b: 2 }, order).map(r => r.id), ['b', 'c', 'a', 'd']);
  assert.deepEqual(rankPaths({ c: 2, b: 2 }, ['c', 'b', 'a', 'd']).map(r => r.id), ['c', 'b', 'a', 'd']);
});
test('pickResults shows 3rd when within 1 point of 2nd', () => {
  assert.equal(pickResults([{ id: 'a', score: 5 }, { id: 'b', score: 4 }, { id: 'c', score: 3 }, { id: 'd', score: 0 }]).length, 3);
});
test('pickResults hides 3rd when 2+ points behind', () => {
  assert.equal(pickResults([{ id: 'a', score: 5 }, { id: 'b', score: 4 }, { id: 'c', score: 2 }]).length, 2);
});
test('pickResults never shows a zero-score 3rd', () => {
  assert.equal(pickResults([{ id: 'a', score: 2 }, { id: 'b', score: 1 }, { id: 'c', score: 0 }]).length, 2);
});
