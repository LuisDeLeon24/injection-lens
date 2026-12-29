import type { Finding, HighlightSegment, Severity } from './types'

const SEVERITY_RANK: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
}

function higherSeverity(left: Severity | null, right: Severity): Severity {
  if (left === null) {
    return right
  }
  return SEVERITY_RANK[right] > SEVERITY_RANK[left] ? right : left
}

export function buildHighlightSegments(text: string, findings: Finding[]): HighlightSegment[] {
  if (text.length === 0) {
    return []
  }

  const boundaries = new Set<number>([0, text.length])
  for (const finding of findings) {
    boundaries.add(Math.max(0, Math.min(text.length, finding.start)))
    boundaries.add(Math.max(0, Math.min(text.length, finding.end)))
  }

  const points = [...boundaries].sort((a, b) => a - b)
  const segments: HighlightSegment[] = []

  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index]
    const end = points[index + 1]
    if (start === end) {
      continue
    }

    const covering = findings.filter((finding) => finding.start < end && finding.end > start)
    let severity: Severity | null = null
    for (const finding of covering) {
      severity = higherSeverity(severity, finding.severity)
    }

    segments.push({
      text: text.slice(start, end),
      findingIds: covering.map((finding) => finding.id),
      severity,
    })
  }

  return segments
}
