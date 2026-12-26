// Checks the shape of the data files. Runs in the browser and in Node.

export const MIN_QUESTIONS = 10;
export const MAX_QUESTIONS = 12;

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const asList = (value) => (Array.isArray(value) ? value : []);

// Returns a list of plain-English errors; an empty list means the data is valid.
// forLaunch also rejects placeholder clubs and unapproved resources.
export function validateData({ questions, paths, clubs }, { forLaunch = false } = {}) {
  const errors = [];
  for (const [name, list] of Object.entries({ questions, paths, clubs })) {
    if (!Array.isArray(list)) errors.push(`The ${name} data must be a list`);
  }
  const pathIds = new Set(asList(paths).map((path) => path?.id).filter(isText));
  checkQuestions(asList(questions), pathIds, errors);
  checkPaths(asList(paths), forLaunch, errors);
  checkClubs(asList(clubs), pathIds, forLaunch, errors);
  return errors;
}

function checkQuestions(questions, pathIds, errors) {
  if (questions.length < MIN_QUESTIONS || questions.length > MAX_QUESTIONS) {
    errors.push(
      `There must be ${MIN_QUESTIONS} to ${MAX_QUESTIONS} questions, but there are ${questions.length}`,
    );
  }
  const questionIds = new Set();
  const optionIds = new Set();
  questions.forEach((question, index) => {
    const where = isText(question?.id) ? `Question "${question.id}"` : `Question ${index + 1}`;
    if (!isText(question?.id)) errors.push(`${where}: missing id`);
    else if (questionIds.has(question.id)) errors.push(`${where}: this id is used more than once`);
    questionIds.add(question?.id);
    if (!isText(question?.text)) errors.push(`${where}: missing text`);

    const options = asList(question?.options);
    if (options.length < 2) errors.push(`${where}: needs at least 2 options`);
    options.forEach((option, optionIndex) => {
      const what = isText(option?.id)
        ? `${where}: option "${option.id}"`
        : `${where}: option ${optionIndex + 1}`;
      if (!isText(option?.id)) errors.push(`${what} is missing an id`);
      else if (optionIds.has(option.id)) errors.push(`${what} uses an id that is already taken`);
      optionIds.add(option?.id);
      if (!isText(option?.label)) errors.push(`${what} is missing a label`);

      const points = Object.entries(option?.points ?? {});
      if (points.length === 0) errors.push(`${what} gives no points to any career`);
      for (const [pathId, value] of points) {
        if (!pathIds.has(pathId)) errors.push(`${what} gives points to unknown career "${pathId}"`);
        if (!Number.isInteger(value) || value < 1) {
          errors.push(`${what} must give "${pathId}" a positive whole number of points`);
        }
      }
    });
  });
}

function checkPaths(paths, forLaunch, errors) {
  // Results always show at least 2 careers.
  if (paths.length < 2) errors.push(`There must be at least 2 careers, but there are ${paths.length}`);
  const ids = new Set();
  paths.forEach((path, index) => {
    const where = isText(path?.id) ? `Career "${path.id}"` : `Career ${index + 1}`;
    if (ids.has(path?.id)) errors.push(`${where}: this id is used more than once`);
    if (isText(path?.id)) ids.add(path.id);
    for (const field of ['id', 'name', 'dayToDay', 'firstStep']) {
      if (!isText(path?.[field])) errors.push(`${where}: missing ${field}`);
    }
    const resources = asList(path?.resources);
    if (resources.length < 2 || resources.length > 3) {
      errors.push(`${where}: needs 2 or 3 resources, but has ${resources.length}`);
    }
    resources.forEach((resource, resourceIndex) => {
      const what = isText(resource?.name)
        ? `${where}: resource "${resource.name}"`
        : `${where}: resource ${resourceIndex + 1}`;
      if (!isText(resource?.name)) errors.push(`${what} is missing a name`);
      if (!isText(resource?.url) || !resource.url.startsWith('https://')) {
        errors.push(`${what} needs a url starting with https://`);
      }
      if (forLaunch && resource?.approved !== true) errors.push(`${what} is not approved yet`);
    });
  });
}

function checkClubs(clubs, pathIds, forLaunch, errors) {
  clubs.forEach((club, index) => {
    const where = isText(club?.name) ? `Club "${club.name}"` : `Club ${index + 1}`;
    if (!isText(club?.name)) errors.push(`${where}: missing name`);
    if (!Array.isArray(club?.paths)) errors.push(`${where}: missing list of paths`);
    for (const pathId of asList(club?.paths)) {
      if (!pathIds.has(pathId)) errors.push(`${where}: lists unknown career "${pathId}"`);
    }
    // The page only links a non-empty url, so anything else there must be https.
    const url = club?.url ?? '';
    if (url !== '' && !(isText(url) && url.startsWith('https://'))) {
      errors.push(`${where}: url must be empty or start with https://`);
    }
    // Truthy, so a typo like "true" in quotes still counts as a placeholder.
    if (forLaunch && club?.placeholder) errors.push(`${where}: is still a placeholder`);
  });
}
