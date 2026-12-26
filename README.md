# TechPath Finder

A web-based career quiz for students. Answer a short set of questions about what you enjoy and get 2-3 tech careers to explore. It is plain HTML, CSS and JavaScript with no framework, no build step and no dependencies, and it collects no personal data.

## Before you start

- Node 21 or newer, to run the tests.
- Python 3, for `npm run serve`.

There is nothing to install with npm.

## Run it

```
npm run serve
```

Then open `http://localhost:8000`. Opening `index.html` directly won't load the data.

To try it on a phone, connect the phone to the same Wi-Fi as the computer and open `http://<computer's IP>:8000`. Allow Python through the firewall if asked. While the server is running, anyone on that network can open the project files, so only do this on a network you trust.

## Test it

```
npm test
```

## Check it is ready to launch

```
npm run check:launch
```

This fails while any placeholder remains. That is expected until launch.

## Changing content

All the words and points live in `data/`. You don't need to touch `js/`.

| File | What it holds |
| --- | --- |
| `questions.json` | The questions, their options, and the points each option gives to careers |
| `paths.json` | The careers: name, what the day looks like, a first step and learning links |
| `clubs.json` | Clubs, and which careers each one is shown with |

The rules:

- There must be 10 to 12 questions, each with at least 2 options.
- Each option gives positive whole-number points to career ids that exist in `paths.json`.
- Each career needs `name`, `dayToDay`, `firstStep` and 2 or 3 resources with `https://` links.
- Each club needs a `name` and a list of career ids in `paths`. Its `url` is either empty or starts with `https://`.
- A resource with `"approved": false` or a club with `"placeholder": true` gets a badge on screen and blocks the launch check. Change these only once the link or club is confirmed.
- The order of careers in `paths.json` decides ties. The tests expect the current seven in their current order and at least one club for each, so update `tests/data.test.js` if you change that on purpose.

Run `npm test` after editing; it tells you exactly what's wrong. The page itself only says it couldn't load.
