// Quiz progress. Every function returns a state without mutating its input.

export function initialState() {
  return { current: 0, answers: {} };
}

export function selectOption(state, questions, questionId, optionId) {
  // A tap from a screen that is no longer showing (e.g. double-tap) is ignored.
  if (questionId !== questions[state.current]?.id) return state;
  return {
    current: state.current + 1,
    answers: { ...state.answers, [questionId]: optionId },
  };
}

export function goBack(state) {
  return { ...state, current: Math.max(0, state.current - 1) };
}

export function isComplete(state, questions) {
  return state.current >= questions.length;
}
