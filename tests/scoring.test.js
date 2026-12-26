import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreAnswers, rankPaths, pickResults, matchReasons, recommend } from '../js/scoring.js';

const order = ['a', 'b', 'c', 'd'];
const qs = [
  {
    id: 'q1',
    options: [
      { id: 'q1a', label: 'Label q1a', points: { a: 2 } },
      { id: 'q1b', label: 'Label q1b', points: { b: 2, c: 1 } },
    ],
  },
  {
    id: 'q2',
    options: [
      { id: 'q2a', label: 'Label q2a', points: { a: 1, c: 1 } },
      { id: 'q2b', label: 'Label q2b', points: { d: 2 } },
    ],
  },
];
const paths = order.map((id) => ({ id, name: id }));
const labelOf = (optionId) => qs.flatMap((q) => q.options).find((o) => o.id === optionId).label;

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
test('matchReasons orders by points then question order', () => {
  assert.deepEqual(matchReasons(qs, { q1: 'q1b', q2: 'q2a' }, 'c'), [labelOf('q1b'), labelOf('q2a')]);
});
test('matchReasons puts higher points before earlier questions', () => {
  assert.deepEqual(matchReasons(qs, { q1: 'q1b', q2: 'q2b' }, 'd'), [labelOf('q2b')]);
  const weighted = [
    { id: 'w1', options: [{ id: 'w1a', label: 'one point', points: { a: 1 } }] },
    { id: 'w2', options: [{ id: 'w2a', label: 'two points', points: { a: 2 } }] },
  ];
  assert.deepEqual(matchReasons(weighted, { w1: 'w1a', w2: 'w2a' }, 'a'), ['two points', 'one point']);
});
test('matchReasons respects max', () => {
  assert.equal(matchReasons(qs, { q1: 'q1b', q2: 'q2a' }, 'c', 1).length, 1);
});
test('recommend returns path objects with score and reasons', () => {
  const r = recommend(qs, paths, { q1: 'q1a', q2: 'q2a' });
  assert.equal(r[0].path.id, 'a'); assert.equal(r[0].score, 3); assert.ok(r[0].reasons.length > 0);
});
