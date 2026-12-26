# AI Usage Log: TechPath Finder

Record of every Claude Code session for the team's AI Declaration & Usage Log.
The lecturer confirmed that AI-assisted coding is allowed for this solution (reported by Edwin, 26 Dec 2026).

Each entry lists: date, purpose, what the AI produced, and what was changed by hand.
Add the chat transcript link for each session where one is available.

---

## Session 1: 26 Dec 2026

- **Tool:** Claude Code (Claude Opus 5.5), VS Code extension
- **Purpose:** Review the project handoff document and connect the GitHub repository.
- **What the AI did:**
  - Read the handoff (project scope, requirements, open questions, AI use rules) and summarised it back.
  - Found the repository `Raiden2309/PRMGT-Quiz` (empty) and cloned it to `C:\PRMGT-Quiz`.
  - Pointed out items to settle: AI coding permission, section 6 open questions, the exact "third path is close" rule, and that GitHub Pages needs a public repo.
- **Produced:** No code or project files.
- **Changed by hand:** Nothing.
- **Transcript link:** _(add)_

## Session 2: 26 Dec 2026

- **Tool:** Claude Code, VS Code extension. Claude Opus 5.5 ran the session (design, plan, coordination, final review). Claude Sonnet 5.6 subagents wrote the code commits. Claude Sonnet and Haiku reviewer agents checked each task.
- **Purpose:** Record decisions from Edwin, then design and build the quiz skeleton.
- **Decisions recorded (from Edwin):**
  - The lecturer allows AI-assisted coding.
  - A log entry is kept for every session (this file).
  - The quiz's purpose is to point a student towards a career goal, e.g. interest in gaming should lead to a game development path, with free sites for building the relevant skills.
- **What the AI did:**
  - Created this log.
  - Proposed a career list and quiz design; Edwin kept the 7-career list for now (game developer, web and app developer, UI/UX designer, data scientist / AI, cybersecurity analyst, electronics and IoT engineer, robotics engineer), open to change while building.
  - Wrote the design document and the implementation plan for the skeleton.
  - Built the skeleton with Claude Code subagents (scoring, quiz state, data validation, placeholder content with link-checked candidate resources, the page), with each task reviewed by a separate reviewer agent.
  - Ran a final review of the whole branch (Opus), which led to a fix round: the phone and browser Back button now moves between screens; a friendly message if a script error stops the quiz loading; the preview server can be reached from a phone on the same Wi-Fi; stricter checks and tests for clubs, careers and results; "IoT" explained and three first steps reworded in the content; README expanded for content editors; this entry corrected.
- **Detailed process record:** the git history (one commit per task, then the fix round).
- **Produced:** `AI_USAGE_LOG.md`, `docs/superpowers/specs/2026-12-26-techpath-finder-design.md`, `docs/superpowers/plans/2026-12-26-techpath-finder-skeleton.md`, `README.md`, `CHANGELOG.md`, `package.json`, `.gitignore`, `index.html`, `css/styles.css`, `js/scoring.js`, `js/quizState.js`, `js/validate.js`, `js/track.js`, `js/app.js`, `data/paths.json`, `data/questions.json`, `data/clubs.json`, `scripts/check-launch.js`, `scripts/serve.py`, `tests/scoring.test.js`, `tests/quizState.test.js`, `tests/validate.test.js`, `tests/data.test.js`
- **Changed by hand:** Nothing yet.
- **Transcript link:** _(add)_
