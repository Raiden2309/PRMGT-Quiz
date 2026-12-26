import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recommend } from '../js/scoring.js';
import { validateData } from '../js/validate.js';

const load = name => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
const questions = load('questions');
const paths = load('paths');
const clubs = load('clubs');
const data = { questions, paths, clubs };

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const answersFrom = pick =>
  Object.fromEntries(questions.map(q => [q.id, q.options[pick(q.options.length)].id]));

test('data files are valid', () => assert.deepEqual(validateData(data), []));

test('every career can be recommended', () => {
  for (const p of paths) {
    const answers = Object.fromEntries(questions.map(q =>
      [q.id, q.options.reduce((best, o) => (o.points[p.id] ?? 0) > (best.points[p.id] ?? 0) ? o : best).id]));
    assert.ok(recommend(questions, paths, answers).some(r => r.path.id === p.id), p.id);
  }
});

test('careers are roughly balanced', () => {
  // max achievable score per career; the weakest must be at least 75% of the strongest
  const max = paths.map(p => questions.reduce((s, q) => s + Math.max(...q.options.map(o => o.points[p.id] ?? 0)), 0));
  assert.ok(Math.min(...max) >= 0.75 * Math.max(...max), JSON.stringify(max));
});

test('every answer set gives 2-3 careers (extremes + 20,000 random)', () => {
  const answerSets = [0, 1, 2, 3].map(i => answersFrom(n => Math.min(i, n - 1)));
  const random = mulberry32(42);
  for (let k = 0; k < 20000; k++) answerSets.push(answersFrom(n => Math.floor(random() * n)));
  assert.equal(answerSets.length, 20004);
  for (const answers of answerSets) {
    const n = recommend(questions, paths, answers).length;
    assert.ok(n >= 2 && n <= 3, `${n} results for ${JSON.stringify(answers)}`);
  }
});
