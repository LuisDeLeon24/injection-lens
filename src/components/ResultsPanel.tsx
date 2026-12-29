import type { FindingType, ScanResult, Severity } from '../detector/types'

const TYPE_LABELS: Record<FindingType, string> = {
  hidden_instruction: 'Hidden instruction',
  invisible_unicode: 'Invisible Unicode',
  html_comment: 'HTML comment',
  hidden_css_text: 'Hidden styled text',
  base64_instruction: 'Base64 instruction',
  fake_system_message: 'Fake system message',
  exfiltration_link: 'Exfiltration link',
}

const SEVERITY_LABELS: Record<Severity, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

interface ResultsPanelProps {
  result: ScanResult
  scanned: boolean
}

export function ResultsPanel({ result, scanned }: ResultsPanelProps) {
  return (
    <div className="results-summary">
      <div className={`score-card level-${scanned ? result.riskLevel : 'idle'}`}>
        <p className="score-label">Risk score</p>
        <p className="score-value" data-testid="risk-score">
          {scanned ? result.riskScore : '—'}
        </p>
        <p className="score-level" data-testid="risk-level">
          {scanned ? result.riskLevel : 'waiting'}
        </p>
      </div>

      <ul className="findings-list" data-testid="findings-list">
        {!scanned ? (
          <li className="finding empty">No scan yet.</li>
        ) : result.findings.length === 0 ? (
          <li className="finding empty" data-testid="no-findings">
            No rule-based findings. Still review the text before pasting it into an agent.
          </li>
        ) : (
          result.findings.map((finding) => (
            <li
              key={finding.id}
              className={`finding severity-${finding.severity}`}
              data-testid="finding-item"
              data-finding-type={finding.type}
            >
              <div className="finding-meta">
                <strong>{TYPE_LABELS[finding.type]}</strong>
                <span>{SEVERITY_LABELS[finding.severity]}</span>
              </div>
              <p>{finding.explanation}</p>
              <code>{finding.excerpt}</code>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
