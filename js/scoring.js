// A 3rd result is shown if it is at most this many points behind the 2nd.
export const CLOSE_MARGIN = 1;

// answers: { [questionId]: optionId }
export function scoreAnswers(questions, answers) {
  const scores = {};
  for (const question of questions) {
    const option = question.options.find((o) => o.id === answers[question.id]);
    if (!option) continue;
    for (const [pathId, points] of Object.entries(option.points)) {
      scores[pathId] = (scores[pathId] ?? 0) + points;
    }
  }
  return scores;
}

export function rankPaths(scores, pathOrder) {
  // sort() is stable, so tied paths keep their pathOrder position.
  return pathOrder
    .map((id) => ({ id, score: scores[id] ?? 0 }))
    .sort((a, b) => b.score - a.score);
}

export function pickResults(ranked) {
  const results = ranked.slice(0, 2);
  const [, second, third] = ranked;
  if (third && third.score > 0 && third.score >= second.score - CLOSE_MARGIN) {
    results.push(third);
  }
  return results;
}
