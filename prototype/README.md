# Prototype setup

Anyone should be able to clone Injection Lens and run the scan in a few minutes.

## Prerequisites

| Tool | Version | Check with | Install |
|------|---------|-----------|---------|
| Node.js | 22+ | `node -v` | https://nodejs.org |
| Git | any | `git -v` | https://git-scm.com |

No API key is required for the core scan.

## 1. Clone the repository

```bash
git clone https://github.com/LuisDeLeon24/injection-lens.git
cd injection-lens
```

## 2. Install dependencies

```bash
npm install
```

## 3. Configure environment variables

The browser app does not read a `.env` file. Do not commit tokens.

Optional Gemma mode asks for a Hugging Face token in the UI. The token stays in memory for that tab only.

## 4. Run the project

```bash
npm run dev
```

Open the local URL Vite prints.

Production build:

```bash
npm run build
npm run preview
```

## 5. Try it out

1. Open the app
2. Click **Hidden instruction in an email**
3. Click **Scan for hidden instructions**
4. Confirm findings and highlighted spans appear
5. Click **Clean copy**

Repeat with the other sample attacks: invisible Unicode, HTML comments / white-on-white text, Base64, fake `system:` message, and the markdown image exfiltration link.

## Fallback if you cannot run it locally

- Screenshots: [`docs/screenshots/`](../docs/screenshots/)
- CI Playwright videos: download the `playwright-e2e` artifact from the pull request checks
- GitHub Pages: after Pages is enabled and `main` is deployed, the static build can be opened from the Pages URL

## Troubleshooting

- **`command not found: npm`** → Node.js is not installed
- **Playwright browser missing** → run `npx playwright install chromium`
- **Gemma error** → the rule-based scan still works; check the token, Gemma license, and network

## Implementation notes

```
[ React UI ] → [ TypeScript detector ]
                    ↓
            findings + clean copy
                    ↓
     optional Hugging Face Gemma call
```

The detector is pure TypeScript and covered by Vitest. Playwright loads each sample, scans, and checks findings.
