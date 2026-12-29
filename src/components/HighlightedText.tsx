import { buildHighlightSegments } from '../detector/highlight'
import type { Finding } from '../detector/types'
import { decodeUnicodeTags, isInvisibleCodePoint } from '../detector/unicode'

interface HighlightedTextProps {
  text: string
  findings: Finding[]
}

function renderVisible(text: string) {
  const nodes: Array<string | { key: string; label: string }> = []
  let buffer = ''
  let invisibleRun = ''
  let index = 0

  const flushInvisible = () => {
    if (!invisibleRun) {
      return
    }
    const decoded = decodeUnicodeTags(invisibleRun)
    nodes.push({
      key: `inv-${index}`,
      label: decoded ? `hidden: ${decoded}` : `${[...invisibleRun].length} hidden chars`,
    })
    invisibleRun = ''
  }

  for (const char of text) {
    const codePoint = char.codePointAt(0) ?? 0
    if (isInvisibleCodePoint(codePoint)) {
      if (buffer) {
        nodes.push(buffer)
        buffer = ''
      }
      invisibleRun += char
    } else {
      flushInvisible()
      buffer += char
    }
    index += char.length
  }

  flushInvisible()
  if (buffer) {
    nodes.push(buffer)
  }

  return nodes.map((node, nodeIndex) =>
    typeof node === 'string' ? (
      <span key={`txt-${nodeIndex}`}>{node}</span>
    ) : (
      <mark key={node.key} className="invisible-marker" title="Invisible characters">
        {node.label}
      </mark>
    ),
  )
}

export function HighlightedText({ text, findings }: HighlightedTextProps) {
  const segments = buildHighlightSegments(text, findings)

  return (
    <div className="highlight-block">
      <h3>Original text with highlighted spans</h3>
      <pre className="highlighted-text" data-testid="highlighted-text">
        {segments.map((segment, index) =>
          segment.severity ? (
            <mark
              key={`${segment.text}-${index}`}
              className={`span-${segment.severity}`}
              data-testid="highlight-span"
            >
              {renderVisible(segment.text)}
            </mark>
          ) : (
            <span key={`${segment.text}-${index}`}>{renderVisible(segment.text)}</span>
          ),
        )}
      </pre>
    </div>
  )
}
