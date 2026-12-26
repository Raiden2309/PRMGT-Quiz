import test from 'node:test';
import assert from 'node:assert/strict';
import { validateData, MIN_QUESTIONS, MAX_QUESTIONS } from '../js/validate.js';

function makeQuestion(n) {
  return {
    id: `q${n}`,
    text: `Question ${n}?`,
    options: [
      { id: `q${n}a`, label: 'A', points: { 'game-dev': 2 } },
      { id: `q${n}b`, label: 'B', points: { 'web-app': 1 } },
    ],
  };
}

function makePath(id) {
  return {
    id,
    name: id,
    dayToDay: 'Day to day',
    firstStep: 'First step',
    resources: [
      { name: 'One', url: 'https://example.com/1', approved: true },
      { name: 'Two', url: 'https://example.com/2', approved: true },
    ],
  };
}

function validData() {
  return {
    questions: Array.from({ length: 10 }, (_, i) => makeQuestion(i + 1)),
    paths: [makePath('game-dev'), makePath('web-app')],
    clubs: [],
  };
}

// Breaks valid data with `change`, then expects an error mentioning every part.
function assertError(change, ...parts) {
  const data = validData();
  change(data);
  const errors = validateData(data);
  assert.ok(
    errors.some((e) => parts.every((part) => e.includes(part))),
    `no error mentions ${parts.join(', ')}: ${JSON.stringify(errors)}`,
  );
}

test('valid data has no errors', () => assert.deepEqual(validateData(validData()), []));

test('question limits are 10 and 12', () => {
  assert.equal(MIN_QUESTIONS, 10);
  assert.equal(MAX_QUESTIONS, 12);
});
test('too few questions', () => assertError((d) => d.questions.pop(), '10'));
test('12 questions are allowed, 13 are too many', () => {
  const d = validData();
  d.questions.push(makeQuestion(11), makeQuestion(12));
  assert.deepEqual(validateData(d), []);
  d.questions.push(makeQuestion(13));
  assert.ok(validateData(d).some((e) => e.includes('12')));
});
test('duplicate question id', () => assertError((d) => { d.questions[1].id = 'q1'; }, '"q1"'));
test('question with one option', () => assertError((d) => d.questions[0].options.pop(), '"q1"'));
test('duplicate option id across questions', () =>
  assertError((d) => { d.questions[1].options[0].id = 'q1a'; }, '"q1a"'));

test('unknown path in points', () =>
  assertError((d) => { d.questions[0].options[0].points = { nope: 1 }; }, '"q1"', '"q1a"', '"nope"'));
test('option with no points', () =>
  assertError((d) => { d.questions[0].options[0].points = {}; }, '"q1a"'));
test('points must be positive integers', () => {
  for (const value of [0, -1, 1.5, '2']) {
    assertError((d) => { d.questions[0].options[0].points = { 'game-dev': value }; }, '"q1a"', 'game-dev');
  }
});

test('path text fields must be non-empty', () => {
  for (const field of ['name', 'dayToDay', 'firstStep']) {
    assertError((d) => { d.paths[0][field] = '  '; }, '"game-dev"', field);
  }
  assertError((d) => { delete d.paths[1].id; }, 'Career 2', 'id');
});
test('a path needs 2 or 3 resources', () => {
  assertError((d) => d.paths[0].resources.pop(), '"game-dev"', 'resources');
  assertError((d) => d.paths[0].resources.push(...d.paths[0].resources), '"game-dev"', 'resources');
});
test('resource needs a name and an https url', () => {
  assertError((d) => { d.paths[0].resources[0].name = ''; }, '"game-dev"', 'name');
  assertError((d) => { d.paths[0].resources[0].url = 'http://example.com'; }, '"game-dev"', 'https://');
});

test('club needs a name and only known paths', () => {
  assertError((d) => { d.clubs = [{ paths: ['game-dev'] }]; }, 'Club 1', 'name');
  assertError((d) => { d.clubs = [{ name: 'Chess', paths: ['nope'] }]; }, '"Chess"', '"nope"');
  assertError((d) => { d.clubs = [{ name: 'Chess' }]; }, '"Chess"', 'paths');
});

test('badly shaped data returns errors instead of throwing', () => {
  assert.ok(validateData({}).length > 0);
  assert.ok(validateData({ questions: [null], paths: [null], clubs: [null] }).length > 0);
  assertError((d) => { d.questions[0].options = [null, null]; }, '"q1"');
});

test('placeholders allowed normally but fail the launch check', () => {
  const d = validData();
  d.clubs = [{ name: 'X', paths: [d.paths[0].id], placeholder: true }];
  assert.deepEqual(validateData(d), []);
  assert.ok(validateData(d, { forLaunch: true }).some((e) => e.includes('"X"')));
});
test('any truthy placeholder value fails the launch check', () => {
  const d = validData();
  d.clubs = [{ name: 'X', paths: ['game-dev'], placeholder: 'true' }];
  assert.ok(validateData(d, { forLaunch: true }).some((e) => e.includes('"X"')));
});
test('club url must be empty or https', () => {
  for (const url of ['http://example.com', 'javascript:alert(1)', 'example.com', 5]) {
    assertError((d) => { d.clubs = [{ name: 'Chess', paths: ['game-dev'], url }]; }, '"Chess"', 'https://');
  }
  for (const url of [undefined, '', 'https://example.com']) {
    const d = validData();
    d.clubs = [{ name: 'Chess', paths: ['game-dev'], url }];
    assert.deepEqual(validateData(d), []);
  }
});
test('unapproved resources fail only the launch check', () => {
  const d = validData();
  delete d.paths[0].resources[0].approved;
  d.paths[0].resources[1].approved = 'true';
  assert.deepEqual(validateData(d), []);
  const errors = validateData(d, { forLaunch: true });
  assert.equal(errors.length, 2);
  assert.ok(errors.every((e) => e.includes('"game-dev"')));
});
test('approved data passes the launch check', () =>
  assert.deepEqual(validateData(validData(), { forLaunch: true }), []));

test('at least 2 careers are required', () =>
  assertError((d) => {
    d.paths = [d.paths[0]];
    d.questions.forEach((q) => { q.options[1].points = { 'game-dev': 1 }; });
  }, '2 careers'));
test('duplicate career id', () =>
  assertError((d) => { d.paths.push(makePath('game-dev')); }, '"game-dev"', 'more than once'));
test('question needs text', () => {
  for (const text of [undefined, '  ']) {
    assertError((d) => { d.questions[0].text = text; }, '"q1"', 'text');
  }
});
test('option needs a label', () => {
  assertError((d) => { delete d.questions[0].options[0].label; }, '"q1"', '"q1a"', 'label');
  assertError((d) => { d.questions[0].options[0].label = ''; }, '"q1a"', 'label');
});
