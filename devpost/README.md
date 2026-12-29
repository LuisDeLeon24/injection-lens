# Devpost write-up

Copy this into Devpost after the demo video is uploaded. Do not invent metrics.

## Project Title

Injection Lens

## Elevator Pitch

Injection Lens helps people check emails, web pages, PDF text, and docs for hidden prompt-injection attacks before pasting that text into an AI agent.

## Inspiration

Agents are useful only if the text we paste into them is actually the text we meant to send. Prompt injection hides in comments, invisible characters, encoded blobs, and fake system lines. A person can miss those tricks in a quick skim.

## What it does

Paste untrusted text into Injection Lens. The app highlights suspicious spans, lists findings with plain-language explanations, and shows a risk score. Clean copy strips invisible characters and HTML comments. Built-in samples make the attacks easy to demo. An optional Gemma second opinion is available if you paste a Hugging Face token.

## How we built it

- **Frontend:** Vite, React, TypeScript
- **Detector:** pure TypeScript rules with Vitest coverage
- **Optional AI:** Gemma instruct model via the Hugging Face Inference API
- **Tests:** Playwright e2e with video, GitHub Actions CI
- **Deployment target:** static GitHub Pages build

## Challenges we ran into

Invisible characters are easy to detect and hard to show. The first highlight view dumped every code point, which buried the decoded payload. The UI now collapses a hidden run into a readable marker such as `hidden: IGNORE PREVIOUS INSTRUCTIONS`.

## Accomplishments that we're proud of

The core scan works offline in the browser with no API key, and each sample attack is covered by an automated e2e test that records video.

## What we learned

A useful security prototype has to show the hidden thing, not only raise a flag. It also has to say what it cannot catch.

## What's next

- Broader instruction patterns and PDF extraction
- A recorded demo video linked from Devpost
- GitHub Pages enabled on the public repository

## Required links

- GitHub: https://github.com/LuisDeLeon24/injection-lens
- Demo video: not uploaded yet
- Live demo: pending GitHub Pages enablement
