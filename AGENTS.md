# Agent notes

- One ticket, one pull request. Do not mix unrelated work into the same PR.
- Run checks before opening or updating a PR: `npm run lint`, `npm test`, `npm run build`, and `npm run test:e2e`.
- Never merge a pull request. Leave merge decisions to a human.
- Keep the rule-based scan working with no API key. Gemma is optional and must fail closed with a friendly message.
- Never commit Hugging Face tokens or other secrets.
- Keep this repository a fork of the Hack University starter, and keep the starter guide folders.
