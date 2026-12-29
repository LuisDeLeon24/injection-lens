# Injection Lens

**Injection Lens helps people who paste emails, web pages, PDF text, or docs into AI agents spot hidden prompt-injection attacks before the model sees them.**

Paste untrusted text, scan it in the browser, and review highlighted spans, a risk score, and a plain-language explanation of each finding. No account and no API key are required for the core scan.

This repository is a fork of the [305 CodeFest / Hack University starter project](https://github.com/HACKUNIVERSITYWORLDWIDE/starter-hackathon-project). The starter guides remain in [`devpost/`](devpost/README.md), [`prototype/`](prototype/README.md), [`presentation/`](presentation/README.md), and [`demo-video/`](demo-video/README.md).

## The problem

People increasingly paste third-party text into agents: invoices, support tickets, meeting notes, HTML snippets. Attackers can hide instructions in that text so a person skims past them while the model still follows them. Common tricks include:

- “Ignore previous instructions” buried in an otherwise normal email
- Zero-width characters and Unicode tags that a reader cannot see
- HTML comments and white-on-white text
- Base64 blobs that decode into commands
- Fake `system:` lines that impersonate a higher-priority role
- Markdown images that send query parameters to an external URL

Injection Lens is a pre-paste check for those patterns.

## What it does

1. You paste text, or load one of the built-in sample attacks.
2. A rule-based scanner runs entirely in the browser.
3. You get a risk score, highlighted spans in the original text, and a list of findings.
4. **Clean copy** strips invisible characters and HTML comments so you can paste a quieter version.
5. Optionally, you can paste a Hugging Face token and ask Gemma for a second opinion. The token stays in memory only. If that call fails, the rule-based results still stand.

## Screenshots

Desktop home screen:

![Injection Lens home screen on desktop](docs/screenshots/home-desktop.png)

Scan of the hidden-email sample:

![Scan results for a hidden instruction in an email](docs/screenshots/scan-hidden-email.png)

Invisible Unicode sample, with the hidden payload decoded:

![Scan results for invisible Unicode tag characters](docs/screenshots/scan-invisible-unicode.png)

Mobile layout after scanning the HTML sample:

![Mobile scan results](docs/screenshots/scan-mobile.png)

## How it works

```
Paste text
   │
   ├─ Rule-based detector (TypeScript, in-browser)
   │     invisible Unicode, HTML comments, hidden CSS,
   │     Base64 instructions, fake system lines,
   │     instruction phrases, exfiltration image URLs
   │
   ├─ Results: risk score, highlighted spans, findings, clean copy
   │
   └─ Optional: Hugging Face Inference API → Gemma instruct model
```

The detector is a pure TypeScript module in `src/detector/`. Each finding includes a type, severity, character span, excerpt, and explanation. The UI never sends the pasted text anywhere unless you explicitly ask Gemma for a second opinion.

**Clean copy** removes invisible Unicode and HTML comments. It does not rewrite visible sentences such as “Ignore all previous instructions.” Those stay highlighted so you can decide what to delete.

**Limits, stated plainly:** this is a prototype rule set, not a complete security product. A determined attacker can invent wording the current patterns do not catch. A clean score is not a guarantee that the text is safe.

## How to run

Requirements: Node.js 22+ and npm.

```bash
git clone https://github.com/LuisDeLeon24/injection-lens.git
cd injection-lens
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Other commands:

```bash
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Judges can try the six sample attacks without pasting anything of their own. A 30-second path:

1. Click **Hidden instruction in an email**
2. Click **Scan for hidden instructions**
3. Read the score, findings, and highlighted spans
4. Click **Clean copy**

More setup notes: [`prototype/README.md`](prototype/README.md).

## How this addresses the judging criteria

These notes describe what the prototype actually contains. They are not scores.

| Criterion | How the project addresses it |
|-----------|------------------------------|
| Technical Difficulty | Pure TypeScript detector with character spans, Unicode tag decoding, Base64 inspection, HTML/CSS hiding checks, unit tests, Playwright e2e with video, CI, and an optional Gemma call that cannot break the core path. |
| Functionality | The MVP scan, samples, highlights, findings, and clean copy run in the browser with no API key. E2E tests load each sample attack, scan, assert findings, and use clean copy. |
| Innovation & Creativity | The product sits *before* the paste into an agent, and it makes invisible payloads visible (decoded tags, comment text, Base64 plaintext) instead of only saying “suspicious.” |
| Design & UX | Dark single-page UI, sample chips for a live demo, mobile stacking, and a clean-copy action. Optional Gemma stays out of the way until a token is pasted. |
| Impact & Usefulness | Anyone who pastes third-party text into an agent can use it immediately. The explanations are written for a person, not only for a security engineer. |
| Presentation & Demo | Built-in attacks make a live demo possible without hunting for payloads. README screenshots, starter pitch/video guides, and CI videos document the flow. A narrated demo video still needs to be recorded and linked before Devpost submission. |

## Tech used

- **Vite + React + TypeScript** — static single-page app, deployable to GitHub Pages
- **Vitest** — detector, cleaner, highlighter, and Gemma client unit tests
- **Playwright** — e2e tests with `video: 'on'`
- **GitHub Actions** — lint, unit tests, build, e2e, artifact upload; Pages deploy workflow
- **Hugging Face Inference API** — optional `google/gemma-3-4b-it` second opinion

No backend, database, accounts, or browser extension.

## Optional Gemma / LLM Gemma Challenge

If you paste a Hugging Face token with Inference Providers permission, Injection Lens calls `google/gemma-3-4b-it` through `https://router.huggingface.co/v1/chat/completions`. The token is kept in React state only. It is never written to `localStorage`, cookies, or the repository.

Gemma access can fail if the token is missing, the Gemma license is not accepted, the account is rate-limited, or the browser cannot reach Hugging Face. In those cases the UI shows a friendly error and the rule-based scan remains complete.

## Tests and CI

On every pull request, [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs lint, unit tests, the production build, and Playwright e2e, then uploads videos and the Playwright report as the `playwright-e2e` artifact.

GitHub Pages deploy is defined in [`.github/workflows/pages.yml`](.github/workflows/pages.yml). Pages must be enabled in the repository settings (Source: GitHub Actions) before that workflow can publish.

## Repository map

```
├── README.md                 ← this file
├── AGENTS.md                 ← contributor rules
├── LESSONS.md                ← lesson template
├── src/detector/             ← rule-based scanner
├── src/gemma/                ← optional Hugging Face client
├── e2e/                      ← Playwright tests
├── docs/screenshots/         ← README images
├── devpost/                  ← Devpost write-up
├── prototype/                ← setup guide
├── presentation/             ← pitch notes
└── demo-video/               ← video script
```

## Credits

- Starter template: [HACKUNIVERSITYWORLDWIDE/starter-hackathon-project](https://github.com/HACKUNIVERSITYWORLDWIDE/starter-hackathon-project) by Hack University
- Event: 305 CodeFest, December 2026
- Repository owner: [LuisDeLeon24](https://github.com/LuisDeLeon24)

## Demo video

A narrated demo video has not been uploaded yet. The recording script is in [`demo-video/README.md`](demo-video/README.md). Playwright also records a video of each e2e sample scan in CI.
