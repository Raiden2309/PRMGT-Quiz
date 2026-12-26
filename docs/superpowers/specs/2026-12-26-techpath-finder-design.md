# TechPath Finder: Design (skeleton / prototype)

Date: 26 Dec 2026. Approved by Edwin in session 2. Source of background: the project handoff (26 Dec 2026).

## Intent

A phone-first quiz for high school and first-year university students, especially women (SDG 9 campaign, CT050-3-3-PRMGT). A student answers questions about what they enjoy and gets career goals that fit them, e.g. someone into gaming gets **game developer**, each with free sites to start building the skills. Results are framed as careers to explore, never a verdict on ability.

This build is the skeleton: the full flow with placeholder content. Edwin expects to change careers, questions and content along the way, and the expert interview (Week 7) will drive further changes.

## Goals
- Full flow works on phone (~375px) and laptop: landing -> 10-12 questions (one per screen, progress, back) -> results -> restart.
- Every possible answer set returns 2-3 careers.
- Questions, points, careers, resources and clubs live in data files; changing them needs no page-code change.
- Scoring is tested.

## Non-goals
- Final copy, real club list, final branding, analytics provider, hosting setup.
- Accounts, databases, mobile apps, original course content.

## Anti-goals (failure even if it works)
- Collecting any personal data, or asking for gender / grades / existing skills.
- Invented club names, links, statistics or expert quotes presented as real.
- Results that read as "you can't do X".

## Constraints
- Plain HTML, CSS, JavaScript; no framework, no build step; free tools only; GitHub Pages later.
- JSON loaded with `fetch`, so development needs a local server.
- Basic accessibility: keyboard use, visible focus, labelled controls, readable contrast.

## Approaches
1. **Plain HTML/CSS/JS with JSON data files** (picked). Matches the handoff and Scope Statement, free to host on GitHub Pages, simple enough for Edwin to explain.
2. A framework (React/Vue) with a build step: more structure, but adds tooling the team must explain and maintain, for a small app.
3. A no-code form tool (Google Forms, Typeform): fast, but limited scoring and result pages, and the brief expects a coded solution.

## Decided
- **Careers (7, can change):** game developer; web and app developer; UI/UX designer; data scientist / AI; cybersecurity analyst; electronics and IoT engineer; robotics engineer.
- **Questions:** everyday interests and situations ("It's Saturday afternoon. What are you most likely doing?"). Each option adds points to one or two careers.
- **Scoring:** show the top 2; show the 3rd if its score is within 1 point of the 2nd. Ties broken by a fixed career order so results are deterministic.
- **Result card:** career name; what the job looks like day to day; "why this matched" quoting 2-3 of the student's answers that scored for it; one first step; 2-3 free learning sites; clubs (placeholders, clearly marked).
- **Links:** Claude suggests candidate free sites and opens each to check it; Shelton approves the final list.
- **Tracking:** a `track(eventName)` function that does nothing yet.
- **Styling:** CSS variables with neutral values until Yana's brand kit (Week 6).
- `CHANGELOG.md` records changes; after the interview, each change notes the advice behind it.

## Left to the builder
- Exact wording of skeleton questions (placeholder copy; Bashar owns final copy).
- How "why this matched" picks answers when more than 3 scored for a career.
- Test runner choice (no-install option preferred, e.g. Node's built-in `node:test`).
