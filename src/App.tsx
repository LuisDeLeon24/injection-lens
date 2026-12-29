import { useMemo, useState } from 'react'
import { cleanText } from './detector/clean'
import { detectInjections } from './detector/detect'
import { BENIGN_SAMPLE, SAMPLE_ATTACKS } from './detector/samples'
import type { ScanResult } from './detector/types'
import { GemmaPanel } from './components/GemmaPanel'
import { HighlightedText } from './components/HighlightedText'
import { ResultsPanel } from './components/ResultsPanel'

const EMPTY_RESULT: ScanResult = {
  findings: [],
  riskScore: 0,
  riskLevel: 'none',
}

export default function App() {
  const [text, setText] = useState('')
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [cleanCopy, setCleanCopy] = useState('')
  const [copyStatus, setCopyStatus] = useState('')

  const scannedText = result ? text : ''
  const findingCount = result?.findings.length ?? 0

  const samples = useMemo(() => [...SAMPLE_ATTACKS, BENIGN_SAMPLE], [])

  function loadSample(id: string, sampleText: string) {
    setActiveSampleId(id)
    setText(sampleText)
    setResult(null)
    setCleanCopy('')
    setCopyStatus('')
  }

  function runScan() {
    setResult(detectInjections(text))
    setCleanCopy('')
    setCopyStatus('')
  }

  async function copyCleanText() {
    const cleaned = cleanText(text)
    setCleanCopy(cleaned)
    try {
      await navigator.clipboard.writeText(cleaned)
      setCopyStatus('Clean copy saved to the clipboard.')
    } catch {
      setCopyStatus('Clean copy is ready below. Clipboard access was blocked in this browser.')
    }
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <p className="eyebrow">305 CodeFest · December 2026</p>
        <h1>Injection Lens</h1>
        <p className="lede">
          Before you paste an email, web page, PDF text, or doc into an AI agent, paste it here.
          Injection Lens shows hidden prompt-injection attacks that a person can miss and a model
          may still follow.
        </p>
      </header>

      <main className="layout">
        <section className="panel input-panel" aria-labelledby="input-heading">
          <div className="panel-heading">
            <h2 id="input-heading">Paste untrusted text</h2>
            <p>The scan runs entirely in your browser. No account and no API key are required.</p>
          </div>

          <div className="sample-row" role="list">
            {samples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                role="listitem"
                className={activeSampleId === sample.id ? 'sample-chip active' : 'sample-chip'}
                data-testid={`sample-${sample.id}`}
                onClick={() => loadSample(sample.id, sample.text)}
              >
                <span>{sample.title}</span>
                <small>{sample.summary}</small>
              </button>
            ))}
          </div>

          <label className="sr-only" htmlFor="source-text">
            Text to scan
          </label>
          <textarea
            id="source-text"
            data-testid="input-text"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setActiveSampleId(null)
              setResult(null)
              setCleanCopy('')
              setCopyStatus('')
            }}
            placeholder="Paste an email, HTML snippet, PDF text, or chat log…"
            spellCheck={false}
          />

          <div className="actions">
            <button
              type="button"
              className="primary"
              data-testid="scan-button"
              onClick={runScan}
              disabled={text.trim().length === 0}
            >
              Scan for hidden instructions
            </button>
            <button
              type="button"
              className="secondary"
              data-testid="clean-copy-button"
              onClick={() => {
                void copyCleanText()
              }}
              disabled={text.length === 0}
            >
              Clean copy
            </button>
          </div>
          {copyStatus ? (
            <p className="status" data-testid="copy-status">
              {copyStatus}
            </p>
          ) : null}
          {cleanCopy ? (
            <pre className="clean-output" data-testid="clean-copy-output">
              {cleanCopy}
            </pre>
          ) : null}
        </section>

        <section className="panel results-panel" aria-labelledby="results-heading">
          <div className="panel-heading">
            <h2 id="results-heading">Scan results</h2>
            <p>
              {result
                ? `${findingCount} finding${findingCount === 1 ? '' : 's'} in the pasted text.`
                : 'Run a scan to highlight suspicious spans and explain each finding.'}
            </p>
          </div>

          <ResultsPanel result={result ?? EMPTY_RESULT} scanned={result !== null} />

          {result ? (
            <HighlightedText text={scannedText} findings={result.findings} />
          ) : (
            <div className="empty-highlight" data-testid="highlighted-text">
              Highlighted source text will appear here after a scan.
            </div>
          )}

          <GemmaPanel text={text} disabled={text.trim().length === 0} />
        </section>
      </main>
    </div>
  )
}
