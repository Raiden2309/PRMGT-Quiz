// Renders the screens and wires up clicks. Decisions live in the other modules.
import { recommend } from './scoring.js';
import { initialState, selectOption, isComplete } from './quizState.js';
import { validateData } from './validate.js';
import { track } from './track.js';

// A double-tap's second tap would land on the screen that has just appeared and
// could skip a question, so answer and Back buttons ignore taps this soon after.
const TAP_GUARD_MS = 300;

const app = document.getElementById('app');
let data;
let state = initialState();
let shownAt = 0;

// Builds an element. Text is always added as text, never parsed as HTML.
function el(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name === 'onClick') element.addEventListener('click', value);
    else element.setAttribute(name, value);
  }
  element.append(...children);
  return element;
}

// Replaces the screen. Focusing the heading tells keyboard and screen reader
// users that the screen changed.
function show(heading, ...children) {
  app.replaceChildren(...children);
  shownAt = performance.now();
  window.scrollTo(0, 0);
  heading?.focus({ preventScroll: true });
}

const tappedTooSoon = () => performance.now() - shownAt < TAP_GUARD_MS;

// focusHeading is false on first load, so the page doesn't grab focus.
function showLanding({ focusHeading = true } = {}) {
  const heading = el('h1', { tabindex: '-1' }, 'TechPath Finder');
  const start = () => {
    track('quiz_start');
    state = { ...state, current: 0 };
    history.pushState({ step: 1 }, '');
    showQuestion();
  };
  show(
    focusHeading ? heading : null,
    heading,
    el('p', {}, `Answer ${data.questions.length} quick questions about what you enjoy. `
      + "We'll suggest tech careers to explore and free places to start."),
    el('p', { class: 'muted' }, "No sign-up. We don't collect any personal details."),
    el('button', { type: 'button', class: 'primary', onClick: start }, 'Start'),
  );
}

function showQuestion() {
  const question = data.questions[state.current];
  const number = state.current + 1;
  const total = data.questions.length;
  const heading = el('h2', { tabindex: '-1', 'aria-describedby': 'count' }, question.text);

  const options = question.options.map((option) => {
    const button = el('button', {
      type: 'button',
      class: 'option',
      'data-question-id': question.id,
      onClick: () => answer(question.id, option.id),
    }, option.label);
    if (state.answers[question.id] === option.id) button.setAttribute('aria-pressed', 'true');
    return button;
  });

  show(
    heading,
    el('p', { id: 'count', class: 'muted' }, `Question ${number} of ${total}`),
    el('progress', { max: total, value: number, 'aria-label': 'Quiz progress' }),
    heading,
    ...options,
    el('button', { type: 'button', class: 'secondary', onClick: back }, 'Back'),
  );
}

function answer(questionId, optionId) {
  if (tappedTooSoon()) return;
  const next = selectOption(state, data.questions, questionId, optionId);
  if (next === state) return;
  state = next;
  history.pushState({ step: state.current + 1 }, '');
  if (isComplete(state, data.questions)) track('quiz_complete');
  showCurrent();
}

function showCurrent() {
  if (isComplete(state, data.questions)) showResults();
  else showQuestion();
}

// The Back button on screen does exactly what the phone or browser Back does.
function back() {
  if (tappedTooSoon()) return;
  history.back();
}

// Each screen has a history entry. Step 0 is the landing page, steps 1 to N are
// the questions and step N+1 is the results. Runs on Back and Forward.
function showStep(event) {
  const step = event.state?.step ?? 0;
  if (step === 0) {
    showLanding();
    return;
  }
  // Never go past the first unanswered question (Forward after Start again).
  state = { ...state, current: Math.min(step - 1, Object.keys(state.answers).length) };
  showCurrent();
}

function restart() {
  track('restart');
  state = initialState();
  // Rewind to the landing page's history entry; showStep then draws it.
  history.go(-history.state.step);
}

const badge = (text) => el('span', { class: 'badge' }, text);

const externalLink = (url, text, attributes = {}) =>
  el('a', { href: url, target: '_blank', rel: 'noopener', ...attributes }, text);

function resourceItem({ name, url, approved }) {
  const link = externalLink(url, name, { onClick: () => track('resource_click') });
  return el('li', {}, link, ...(approved ? [] : [' ', badge('Link not yet confirmed')]));
}

function clubItem({ name, location, url, placeholder }) {
  return el(
    'li',
    {},
    url ? externalLink(url, name) : name,
    ...(location ? [`, ${location}`] : []),
    ...(placeholder ? [' ', badge('Placeholder')] : []),
  );
}

// A heading and a list, or nothing when there is nothing to list.
function listSection(title, items) {
  return items.length ? [el('h4', {}, title), el('ul', {}, ...items)] : [];
}

function resultCard({ path, reasons }) {
  const clubs = data.clubs.filter((club) => club.paths.includes(path.id));
  return el(
    'section',
    { class: 'card' },
    el('h3', {}, path.name),
    el('p', {}, path.dayToDay),
    ...listSection('Why this matched', reasons.map((reason) => el('li', {}, reason))),
    el('h4', {}, 'First step'),
    el('p', {}, path.firstStep),
    ...listSection('Free places to learn', path.resources.map(resourceItem)),
    ...listSection('Clubs to check out', clubs.map(clubItem)),
  );
}

function showResults() {
  const heading = el('h2', { tabindex: '-1' }, 'Careers to explore');
  show(
    heading,
    heading,
    el('p', {}, 'These are places to start, not limits. Anyone can learn these skills.'),
    ...recommend(data.questions, data.paths, state.answers).map(resultCard),
    el('button', { type: 'button', class: 'primary', onClick: restart }, 'Start again'),
  );
}

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

async function start() {
  try {
    const [questions, paths, clubs] = await Promise.all(
      ['data/questions.json', 'data/paths.json', 'data/clubs.json'].map(loadJson),
    );
    const errors = validateData({ questions, paths, clubs });
    if (errors.length) throw new Error(errors.join('\n'));
    data = { questions, paths, clubs };
    history.scrollRestoration = 'manual';
    window.addEventListener('popstate', showStep);
    // After a page refresh the answers are gone, so rewind to the landing entry.
    if (history.state?.step) history.go(-history.state.step);
    showLanding({ focusHeading: false });
  } catch (error) {
    console.error(error);
    show(null, el('p', { role: 'alert' }, "Sorry, the quiz couldn't load. Please refresh the page."));
  }
}

start();
