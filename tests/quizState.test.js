import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, selectOption, goBack, isComplete } from '../js/quizState.js';

const qs = [
  { id: 'q1', options: [{ id: 'q1a' }, { id: 'q1b' }] },
  { id: 'q2', options: [{ id: 'q2a' }, { id: 'q2b' }] },
];

test('changing an answer after Back replaces it', () => {
  let s = selectOption(initialState(), qs, 'q1', 'q1a');
  s = goBack(s);
  s = selectOption(s, qs, 'q1', 'q1b');
  assert.deepEqual(s.answers, { q1: 'q1b' }); assert.equal(s.current, 1);
});
test('a second tap on an old screen is ignored', () => {
  let s = selectOption(initialState(), qs, 'q1', 'q1a');
  s = selectOption(s, qs, 'q1', 'q1b');
  assert.deepEqual(s.answers, { q1: 'q1a' }); assert.equal(s.current, 1);
});
test('restart clears answers', () => {
  assert.deepEqual(initialState(), { current: 0, answers: {} });
});
test('goBack stops at 0 and isComplete detects the end', () => {
  assert.equal(goBack(initialState()).current, 0);
  let s = selectOption(initialState(), qs, 'q1', 'q1a');
  s = selectOption(s, qs, 'q2', 'q2b');
  assert.equal(isComplete(s, qs), true);
});
test('state functions never mutate their input', () => {
  const start = initialState();
  const next = selectOption(start, qs, 'q1', 'q1a');
  const back = goBack(next);
  assert.deepEqual(start, { current: 0, answers: {} });
  assert.deepEqual(next, { current: 1, answers: { q1: 'q1a' } });
  assert.notEqual(back, next);
});
