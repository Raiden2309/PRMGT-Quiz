// Fails if the data files are invalid or still contain placeholders.
import fs from 'node:fs';
import { validateData } from '../js/validate.js';

function readData(name) {
  try {
    return JSON.parse(fs.readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
  } catch (error) {
    console.error(`Could not read data/${name}.json: ${error.message}`);
    process.exit(1);
  }
}

const data = {
  questions: readData('questions'),
  paths: readData('paths'),
  clubs: readData('clubs'),
};
const errors = validateData(data, { forLaunch: true });
if (errors.length > 0) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log('Ready for launch: no placeholders left.');
