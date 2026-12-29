# Presentation notes

Use the starter 8-slide structure. Keep each slide short.

| # | Slide | What to show |
|---|-------|----------------|
| 1 | Title | Injection Lens — see hidden prompt injection before you paste |
| 2 | Problem | People paste emails, pages, and docs into agents. Hidden instructions can ride along. |
| 3 | Solution | Paste the text here first. The app highlights attacks a reader can miss. |
| 4 | Demo | Load **Hidden instruction in an email**, scan, then **Invisible Unicode characters**. |
| 5 | How it works | Browser UI → TypeScript rules → findings. Optional Gemma second opinion. |
| 6 | Impact | A pre-paste check that needs no account. Say the limit: rules can miss novel wording. |
| 7 | What's next | Demo video, Pages deploy, broader patterns |
| 8 | Thanks | Repo: https://github.com/LuisDeLeon24/injection-lens |

## Demo insurance

1. Have the app open on the sample chips before presenting.
2. If the network fails, skip Gemma and stay on the rule-based scan.
3. Keep the README screenshots ready as a backup.

## Q&A

- **Hardest part?** Showing invisible payloads without drowning the reader in code points.
- **Different from a generic “AI detector”?** This looks for injection tricks in pasted source text, including comments, CSS hiding, Base64, and tag characters.
- **Who is it for?** Anyone about to paste third-party text into an agent.
- **What's next?** Record the demo video, enable Pages, and expand the rule set.
