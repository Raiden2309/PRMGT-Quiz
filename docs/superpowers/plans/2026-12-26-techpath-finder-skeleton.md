# TechPath Finder Skeleton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A working end-to-end quiz (landing -> 10-12 questions -> 2-3 career results -> restart) with placeholder content, tested scoring, and all content in JSON.

**Architecture:** Pure ES modules (`scoring.js`, `quizState.js`, `validate.js`) hold all logic and are tested with Node's built-in test runner. `app.js` only renders screens and wires clicks; it fetches `data/*.json` at start. No framework, no build step, no dependencies.

**Tech Stack:** HTML, CSS, JavaScript (ES modules); Node 24 `node:test` for tests; `python -m http.server` for local serving.

**Spec:** `docs/superpowers/specs/2026-12-26-techpath-finder-design.md`

## Global Constraints

- Plain HTML, CSS, JavaScript; no framework, no build step, no npm dependencies; free tools only.
- No personal data collected; never ask for gender, grades or existing skills.
- Every possible answer set returns 2-3 careers.
- Questions, points, careers, resources and clubs live in `data/*.json`; changing them needs no change to `js/`.
- Never invent club names, links, statistics or expert quotes. Placeholders carry `"placeholder": true` (clubs) or `"approved": false` (resources) and are visibly badged in the UI.
- Results are worded as careers to explore, never a verdict on ability. Plain English.
- Accessibility: keyboard use, visible focus, labelled controls, readable contrast.
- Works at 375px phone width and on a laptop.
- Careers and tie-break order (exactly this order): `game-dev`, `web-app`, `ui-ux`, `data-ai`, `cybersecurity`, `electronics-iot`, `robotics`.
- Scoring: top 2; 3rd shown if its score is within 1 point of the 2nd.
- Styling uses CSS variables with neutral values (brand kit comes later).
- `track(eventName)` exists and does nothing.

## Review Focus

1. **Changing an answer via Back** — the old answer is replaced, not counted twice. (Test in Task 2.)
2. **Double-tap on an option** — a second tap on the same screen must not skip the next question. (Test in Task 2.)
3. **Restart** — all previous answers are cleared. (Test in Task 2.)
4. **Data fails to load** (opened as a file, offline, bad JSON) — a friendly message, not a blank page. (Manual check in Task 5.)
5. **Keyboard-only use** — Tab/Enter/Space completes the whole quiz, focus is visible and moves to each new question heading. (Manual check in Task 5.)

---

## File Structure

```
package.json              "type": "module"; scripts: test, serve, check:launch
.gitignore
README.md                 how to run, test, edit content
CHANGELOG.md
index.html                single page; <main id="app"> is filled by app.js
css/styles.css            CSS variables + mobile-first layout
js/scoring.js             pure: answers -> ranked careers -> 2-3 results with reasons
js/quizState.js           pure: current question, answers, back, restart
js/validate.js            pure: checks the data files' shape; launch check for placeholders
js/track.js               track(eventName): no-op
js/app.js                 rendering + event wiring only
data/paths.json           7 careers, in tie-break order
data/questions.json       10-12 questions
data/clubs.json           placeholder clubs
scripts/check-launch.js   fails if any placeholder remains
tests/scoring.test.js
tests/quizState.test.js
tests/validate.test.js
tests/data.test.js        runs the real data files through validation and scoring
```

**Data shapes (used by every task):**

```js
// paths.json: array, order = tie-break order
{ id: "game-dev", name: "Game developer", dayToDay: "...", firstStep: "...",
  resources: [ { name: "...", url: "https://...", approved: false } ] }   // 2-3 resources

// questions.json: array
{ id: "q1", text: "...",
  options: [ { id: "q1a", label: "...", points: { "game-dev": 2, "ui-ux": 1 } } ] }

// clubs.json: array
{ name: "[PLACEHOLDER] ...", location: "...", url: "", paths: ["game-dev"], placeholder: true }

// answers: { [questionId]: optionId }
```

---

### Task 1: Project setup and core scoring

**Files:**
- Create: `package.json`, `.gitignore`, `README.md`, `js/scoring.js`
- Test: `tests/scoring.test.js`

**Interfaces:**
- Produces:
  - `scoreAnswers(questions, answers) -> { [pathId]: number }` (only paths that received points appear; unanswered questions and unknown option ids are ignored)
  - `rankPaths(scores, pathOrder: string[]) -> Array<{ id, score }>` (every id in `pathOrder`, missing scores = 0, sorted by score desc, ties by position in `pathOrder`)
  - `pickResults(ranked) -> Array<{ id, score }>` (first 2, plus the 3rd if `third.score > 0 && third.score >= second.score - CLOSE_MARGIN`)
  - `export const CLOSE_MARGIN = 1`

- [ ] **Step 1: Create `package.json`**

`{ "name": "techpath-finder", "private": true, "type": "module", "scripts": { "test": "node --test tests/", "serve": "python -m http.server 8000", "check:launch": "node scripts/check-launch.js" } }`. `.gitignore`: `node_modules/`, `.DS_Store`, `Thumbs.db`.

- [ ] **Step 2: Write failing tests in `tests/scoring.test.js`**

Fixture: `order = ['a','b','c','d']`; questions `q1` (options `q1a` points `{a:2}`, `q1b` points `{b:2,c:1}`), `q2` (`q2a` `{a:1,c:1}`, `q2b` `{d:2}`).

```js
test('scoreAnswers sums points of chosen options', () => {
  assert.deepEqual(scoreAnswers(qs, { q1: 'q1b', q2: 'q2a' }), { b: 2, c: 2, a: 1 });
});
test('scoreAnswers ignores unanswered and unknown options', () => {
  assert.deepEqual(scoreAnswers(qs, { q1: 'zzz' }), {});
});
test('rankPaths includes zero scores and breaks ties by order', () => {
  assert.deepEqual(rankPaths({ c: 2, b: 2 }, order).map(r => r.id), ['b','c','a','d']);
  assert.deepEqual(rankPaths({ c: 2, b: 2 }, ['c','b','a','d']).map(r => r.id), ['c','b','a','d']);
});
test('pickResults shows 3rd when within 1 point of 2nd', () => {
  assert.equal(pickResults([{id:'a',score:5},{id:'b',score:4},{id:'c',score:3},{id:'d',score:0}]).length, 3);
});
test('pickResults hides 3rd when 2+ points behind', () => {
  assert.equal(pickResults([{id:'a',score:5},{id:'b',score:4},{id:'c',score:2}]).length, 2);
});
test('pickResults never shows a zero-score 3rd', () => {
  assert.equal(pickResults([{id:'a',score:2},{id:'b',score:1},{id:'c',score:0}]).length, 2);
});
```

- [ ] **Step 3: Run `npm test`** — Expected: FAIL (cannot find `js/scoring.js`).

- [ ] **Step 4: Implement the three functions and `CLOSE_MARGIN` in `js/scoring.js`.** Use a stable sort with the index in `pathOrder` as the tie-break.

- [ ] **Step 5: Run `npm test`** — Expected: 6 passing.

- [ ] **Step 6: Write `README.md`**: what the project is (one paragraph), `npm run serve` then open `http://localhost:8000` (opening `index.html` directly won't load the data), `npm test`, and "edit `data/*.json` to change content".

- [ ] **Step 7: Commit** `git add package.json .gitignore README.md js/scoring.js tests/scoring.test.js && git commit -m "Add project setup and core scoring"`

---

### Task 2: Match reasons, recommend, and quiz state

**Files:**
- Modify: `js/scoring.js`
- Create: `js/quizState.js`
- Test: `tests/scoring.test.js`, `tests/quizState.test.js`

**Interfaces:**
- Consumes: Task 1 functions.
- Produces:
  - `matchReasons(questions, answers, pathId, max = 3) -> string[]` — labels of chosen options that gave `pathId` points, ordered by points desc then question order, at most `max`.
  - `recommend(questions, paths, answers) -> Array<{ path, score, reasons }>` — `path` is the full object from `paths.json`; tie-break order = order of `paths`.
  - `initialState() -> { current: 0, answers: {} }`
  - `selectOption(state, questions, questionId, optionId) -> state` — if `questionId !== questions[state.current]?.id` returns `state` unchanged; else records the answer and advances `current` by 1.
  - `goBack(state) -> state` — `current - 1`, minimum 0; answers kept.
  - `isComplete(state, questions) -> boolean` — `state.current >= questions.length`.
  - All state functions return new objects; never mutate.

- [ ] **Step 1: Add failing tests** (same fixture as Task 1, plus `paths = order.map(id => ({ id, name: id }))`)

```js
test('matchReasons orders by points then question order', () => {
  assert.deepEqual(matchReasons(qs, { q1: 'q1b', q2: 'q2a' }, 'c'), [labelOf('q1b'), labelOf('q2a')]);
});
test('matchReasons respects max', () => {
  assert.equal(matchReasons(qs, { q1: 'q1b', q2: 'q2a' }, 'c', 1).length, 1);
});
test('recommend returns path objects with score and reasons', () => {
  const r = recommend(qs, paths, { q1: 'q1a', q2: 'q2a' });
  assert.equal(r[0].path.id, 'a'); assert.equal(r[0].score, 3); assert.ok(r[0].reasons.length > 0);
});
```

In `tests/quizState.test.js` (Review Focus 1-3):

```js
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
```

- [ ] **Step 2: Run `npm test`** — Expected: new tests FAIL.
- [ ] **Step 3: Implement `matchReasons`, `recommend` in `js/scoring.js` and the state functions in `js/quizState.js`.**
- [ ] **Step 4: Run `npm test`** — Expected: all passing.
- [ ] **Step 5: Commit** `git add js/scoring.js js/quizState.js tests/ && git commit -m "Add match reasons, recommend and quiz state"`

---

### Task 3: Data validation and launch check

**Files:**
- Create: `js/validate.js`, `scripts/check-launch.js`
- Test: `tests/validate.test.js`

**Interfaces:**
- Produces:
  - `validateData({ questions, paths, clubs }, { forLaunch = false } = {}) -> string[]` — empty array means valid. Each message names the offending id.
  - `export const MIN_QUESTIONS = 10, MAX_QUESTIONS = 12`

Rules: question count between 10 and 12; question ids unique; each question has ≥ 2 options; option ids unique across the file; every option's `points` has ≥ 1 key, every key is a path id, every value a positive integer; every path has non-empty `id`, `name`, `dayToDay`, `firstStep` and 2-3 resources each with `name` and a `url` starting `https://`; every club has `name` and `paths` containing only known path ids. With `forLaunch: true`, also: any club with `placeholder: true`, or any resource where `approved !== true`, is an error.

- [ ] **Step 1: Write failing tests** with a helper `validData()` that builds 10 minimal valid questions and 2 valid paths.

```js
test('valid data has no errors', () => assert.deepEqual(validateData(validData()), []));
test('too few questions', () => { const d = validData(); d.questions.pop();
  assert.ok(validateData(d).some(e => e.includes('10'))); });
test('unknown path in points', () => { const d = validData(); d.questions[0].options[0].points = { nope: 1 };
  assert.ok(validateData(d).some(e => e.includes('nope'))); });
test('option with no points', () => { const d = validData(); d.questions[0].options[0].points = {};
  assert.ok(validateData(d).some(e => e.includes(d.questions[0].options[0].id))); });
test('placeholders allowed normally but fail the launch check', () => {
  const d = validData(); d.clubs = [{ name: 'X', paths: [d.paths[0].id], placeholder: true }];
  assert.deepEqual(validateData(d), []);
  assert.ok(validateData(d, { forLaunch: true }).length > 0);
});
```

- [ ] **Step 2: Run `npm test`** — Expected: FAIL.
- [ ] **Step 3: Implement `validateData` in `js/validate.js`.**
- [ ] **Step 4: Implement `scripts/check-launch.js`**: read the three JSON files with `fs.readFileSync`, call `validateData(data, { forLaunch: true })`, print each error, `process.exit(1)` if any, else print `Ready for launch: no placeholders left.`
- [ ] **Step 5: Run `npm test`** — Expected: all passing.
- [ ] **Step 6: Commit** `git add js/validate.js scripts/ tests/validate.test.js && git commit -m "Add data validation and launch check"`

---

### Task 4: Skeleton content

**Files:**
- Create: `data/paths.json`, `data/questions.json`, `data/clubs.json`
- Test: `tests/data.test.js`

**Interfaces:**
- Consumes: `validateData`, `recommend`, `scoreAnswers` (Tasks 1-3).

Content rules:
- `paths.json`: the 7 careers in the Global Constraints order. Names: Game developer; Web and app developer; UI/UX designer; Data scientist / AI; Cybersecurity analyst; Electronics and IoT engineer; Robotics engineer. `dayToDay` 1-2 plain sentences; `firstStep` one concrete, free action.
- Resources: 2-3 per career, all `"approved": false`. Candidates to check (replace any that fail): Game: Scratch, Godot docs "Your first 2D game", CS50 Games. Web: freeCodeCamp, The Odin Project, MDN Learn. UI/UX: Figma Learn, Laws of UX. Data/AI: Kaggle Learn, Elements of AI, Google ML Crash Course. Cyber: picoCTF, TryHackMe (free rooms), Cisco NetAcad Intro to Cybersecurity. Electronics: Arduino docs, Wokwi, Raspberry Pi Projects. Robotics: Raspberry Pi Projects (robot buggy), Tinkercad, Arduino docs. **Check each URL** with `curl -sIL -o /dev/null -w "%{http_code} %{url_effective}\n" <url>` and keep only 200s. Use the final URL.
- `questions.json`: 12 questions about everyday interests and situations (example: "It's Saturday afternoon. What are you most likely doing?"). 4 options each; each option gives 1-2 points to 1 or 2 careers. No questions about grades, skills or gender. At least one option clearly points to gaming -> `game-dev`.
- `clubs.json`: 3 entries, `"name": "[PLACEHOLDER] Club to be confirmed by Shelton"`, `"location": "To be confirmed"`, `"url": ""`, `"placeholder": true`; together their `paths` cover all 7 careers.

- [ ] **Step 1: Write `tests/data.test.js`** (loads the real files with `JSON.parse(readFileSync(new URL('../data/x.json', import.meta.url)))`)

```js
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
  // extremes: all option index i for i in 0..3; random: seeded mulberry32(42)
  for (const answers of answerSets) {
    const n = recommend(questions, paths, answers).length;
    assert.ok(n >= 2 && n <= 3);
  }
});
```

- [ ] **Step 2: Run `npm test`** — Expected: FAIL (data files missing).
- [ ] **Step 3: Write `data/paths.json`** with links checked as above.
- [ ] **Step 4: Write `data/questions.json` and `data/clubs.json`.**
- [ ] **Step 5: Run `npm test`** — Expected: all passing. If balance or reachability fails, adjust points, not the test.
- [ ] **Step 6: Run `npm run check:launch`** — Expected: exit 1 listing the placeholder clubs and unapproved resources (this is correct for the skeleton).
- [ ] **Step 7: Commit** `git add data/ tests/data.test.js && git commit -m "Add skeleton content with placeholder clubs and candidate links"`

---

### Task 5: The page

**Files:**
- Create: `index.html`, `css/styles.css`, `js/track.js`, `js/app.js`, `CHANGELOG.md`
- Modify: `AI_USAGE_LOG.md`

**Interfaces:**
- Consumes: `recommend` (scoring.js), `initialState`, `selectOption`, `goBack`, `isComplete` (quizState.js), `validateData` (validate.js).
- Produces: `track(eventName: string) -> void` (no-op) in `js/track.js`.

Screens (`app.js` renders one at a time into `<main id="app">`):
- **Landing:** `<h1>TechPath Finder</h1>`; "Answer 12 quick questions about what you enjoy. We'll suggest tech careers to explore and free places to start."; "No sign-up. We don't collect any personal details."; Start button. Question count in the text comes from the data.
- **Question:** "Question N of M" and a `<progress>` with an `aria-label`; question text in an `<h2 tabindex="-1">` that receives focus on render; one `<button>` per option (`aria-pressed="true"` on the saved answer) carrying the question id; Back button (on question 1 it returns to landing).
- **Results:** `<h2>Careers to explore</h2>`; "These are places to start, not limits. Anyone can learn these skills."; one card per result: `<h3>` name, `dayToDay`, "Why this matched" list of `reasons`, "First step", "Free places to learn" (links open in a new tab with `rel="noopener"`; badge "Link not yet confirmed" when `approved` is false), "Clubs to check out" (clubs whose `paths` include this id; badge "Placeholder" when `placeholder` is true). "Start again" button resets to `initialState()` and the landing screen. Results heading gets focus.
- **Error:** if any fetch fails or `validateData` returns errors: "Sorry, the quiz couldn't load. Please refresh the page." (log the details to the console).
- `track` calls: `quiz_start`, `quiz_complete`, `resource_click`, `restart`.

Styling: CSS variables (`--color-bg`, `--color-text`, `--color-accent`, `--color-muted`, `--radius`, `--font`) with neutral values and contrast ≥ 4.5:1; system font stack; mobile-first single column, max-width ~40rem on laptop; option buttons full width, at least 44px tall; strong `:focus-visible` outline; no horizontal scroll at 375px.

- [ ] **Step 1: Write `js/track.js`, `index.html` (loads `css/styles.css` and `<script type="module" src="js/app.js">`), `css/styles.css`.**
- [ ] **Step 2: Write `js/app.js`** as above. Keep every decision in the pure modules; `app.js` only renders and wires.
- [ ] **Step 3: Run `npm test`** — Expected: all passing (no logic moved into app.js).
- [ ] **Step 4: Manual check in a browser** with `npm run serve` at `http://localhost:8000`, at 375px width and laptop width:
  - full quiz completes; results show 2-3 cards with reasons, links, clubs and badges
  - Back to a previous question shows the saved choice; changing it gives a different result if points differ
  - fast double tap does not skip a question
  - keyboard only: Tab/Enter/Space through everything, focus visible, focus lands on each new heading
  - Start again returns to landing with no answers kept
  - open `index.html` directly as a file: the error message appears (Review Focus 4)
  - browser network tab: only requests for the page's own files; nothing sent anywhere else
- [ ] **Step 5: Write `CHANGELOG.md`** with `## Unreleased: prototype skeleton (26 Dec 2026)` listing what exists and that content is placeholder.
- [ ] **Step 6: Add the session entry to `AI_USAGE_LOG.md`** (what was built, what was changed by hand).
- [ ] **Step 7: Commit** `git add index.html css/ js/track.js js/app.js CHANGELOG.md AI_USAGE_LOG.md && git commit -m "Add quiz page: landing, questions, results"`
