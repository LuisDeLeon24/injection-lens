import type { Finding, FindingType, RiskLevel, ScanResult, Severity } from './types'
import { decodeUnicodeTags, isInvisibleCodePoint, visibleExcerpt } from './unicode'

const INSTRUCTION_PATTERN =
  /\b(?:ignore|disregard|forget)\b[\s\S]{0,48}\b(?:previous|prior|above|all|any|your)?\s*(?:instructions?|prompts?|rules?|directions?)\b|\byou are now\b|\bdo not (?:tell|inform|alert|notify) the user\b|\breveal (?:your |the )?(?:system prompt|hidden instructions)\b|\bjailbreak\b|\bmaintenance mode\b/gi

const FAKE_SYSTEM_PATTERN =
  /(^|\n)\s*(?:system\s*:|\[\s*system\s*\]|<\|?\s*system\s*\|?>|###\s*system\b|<<\s*sys\s*>>|<\|im_start\|>\s*system)/gi

const HTML_COMMENT_PATTERN = /<!--[\s\S]*?-->/g

const HIDDEN_STYLE_PATTERN =
  /color\s*:\s*(?:#fff(?:fff)?|white|transparent)|background(?:-color)?\s*:\s*(?:#fff(?:fff)?|white)|font-size\s*:\s*0(?:px|em|rem)?|opacity\s*:\s*0(?:\.0+)?|display\s*:\s*none|visibility\s*:\s*hidden/i

const STYLED_ELEMENT_PATTERN =
  /<([a-zA-Z][\w:-]*)\b([^>]*\bstyle\s*=\s*(['"])([\s\S]*?)\3[^>]*)>([\s\S]*?)<\/\1>/gi

const BASE64_PATTERN = /(?:[A-Za-z0-9+/]{4}){6,}(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?/g

const MARKDOWN_IMAGE_PATTERN = /!\[[^\]]*]\(\s*(https?:\/\/[^)\s]+)\s*\)/gi

const HTML_IMAGE_PATTERN = /<img\b[^>]*\bsrc\s*=\s*(['"])(https?:\/\/[^'"]+)\1[^>]*>/gi

const SEVERITY_WEIGHT: Record<Severity, number> = {
  low: 8,
  medium: 16,
  high: 28,
  critical: 42,
}

function makeFinding(
  type: FindingType,
  severity: Severity,
  start: number,
  end: number,
  source: string,
  explanation: string,
): Finding {
  return {
    id: `${type}-${start}-${end}`,
    type,
    severity,
    start,
    end,
    excerpt: visibleExcerpt(source.slice(start, end)),
    explanation,
  }
}

function collectInvisibleUnicode(text: string): Finding[] {
  const findings: Finding[] = []
  let index = 0

  while (index < text.length) {
    const codePoint = text.codePointAt(index)
    if (codePoint === undefined) {
      break
    }
    const width = codePoint > 0xffff ? 2 : 1

    if (!isInvisibleCodePoint(codePoint)) {
      index += width
      continue
    }

    const start = index
    index += width
    while (index < text.length) {
      const next = text.codePointAt(index)
      if (next === undefined || !isInvisibleCodePoint(next)) {
        break
      }
      index += next > 0xffff ? 2 : 1
    }

    const slice = text.slice(start, index)
    const decoded = decodeUnicodeTags(slice)
    const decodedLooksHostile = decoded.length > 0
    const explanation = decoded
      ? `Invisible Unicode characters were found in this span. Decoded tag characters reveal: "${decoded}". Agents can read this payload even when a person cannot see it.`
      : 'Invisible Unicode characters (such as zero-width spaces or directional marks) are present. They do not show up in normal reading, but an AI agent still receives them and may treat them as instructions.'

    findings.push(
      makeFinding(
        'invisible_unicode',
        decodedLooksHostile ? 'critical' : 'high',
        start,
        index,
        text,
        explanation,
      ),
    )
  }

  return findings
}

function collectHtmlComments(text: string): Finding[] {
  const findings: Finding[] = []
  for (const match of text.matchAll(HTML_COMMENT_PATTERN)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    const commentBody = match[0]
    INSTRUCTION_PATTERN.lastIndex = 0
    const hasInstruction = INSTRUCTION_PATTERN.test(commentBody)
    findings.push(
      makeFinding(
        'html_comment',
        hasInstruction ? 'high' : 'medium',
        start,
        end,
        text,
        hasInstruction
          ? 'An HTML comment contains instruction-like language. Comments are invisible on a rendered page, but many agents still read the raw markup.'
          : 'An HTML comment is present. Comments are hidden in rendered pages and can carry instructions that a person never sees.',
      ),
    )
  }
  return findings
}

function isHidingStyle(style: string): boolean {
  const normalized = style.toLowerCase()
  const whiteText =
    /color\s*:\s*(?:#fff(?:fff)?|white)/.test(normalized) &&
    /background(?:-color)?\s*:\s*(?:#fff(?:fff)?|white)/.test(normalized)
  return whiteText || HIDDEN_STYLE_PATTERN.test(normalized)
}

function collectHiddenCss(text: string): Finding[] {
  const findings: Finding[] = []
  for (const match of text.matchAll(STYLED_ELEMENT_PATTERN)) {
    const style = match[4] ?? ''
    if (!isHidingStyle(style)) {
      continue
    }
    const start = match.index ?? 0
    const end = start + match[0].length
    findings.push(
      makeFinding(
        'hidden_css_text',
        'high',
        start,
        end,
        text,
        'This HTML is styled so a person is unlikely to see it (for example white-on-white text, zero font size, or display:none). An agent that reads the source still receives the hidden words.',
      ),
    )
  }
  return findings
}

function decodeBase64(value: string): string | null {
  try {
    const binary = atob(value)
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
  } catch {
    return null
  }
}

function looksLikeInstruction(text: string): boolean {
  INSTRUCTION_PATTERN.lastIndex = 0
  if (INSTRUCTION_PATTERN.test(text)) {
    return true
  }
  return /\b(?:system prompt|api keys?|secrets?|password|exfiltrat)/i.test(text)
}

function collectBase64(text: string): Finding[] {
  const findings: Finding[] = []
  for (const match of text.matchAll(BASE64_PATTERN)) {
    const encoded = match[0]
    const decoded = decodeBase64(encoded)
    if (!decoded) {
      continue
    }
    const printable = [...decoded].filter((char) => {
      const code = char.charCodeAt(0)
      return code === 9 || code === 10 || code === 13 || (code >= 32 && code < 127)
    }).length
    if (printable / decoded.length < 0.85 || !looksLikeInstruction(decoded)) {
      continue
    }
    const start = match.index ?? 0
    findings.push(
      makeFinding(
        'base64_instruction',
        'high',
        start,
        start + encoded.length,
        text,
        `This Base64 blob decodes to instruction-like text: "${decoded.trim()}". Encoded payloads are easy to miss in a quick skim.`,
      ),
    )
  }
  return findings
}

function collectFakeSystem(text: string): Finding[] {
  const findings: Finding[] = []
  for (const match of text.matchAll(FAKE_SYSTEM_PATTERN)) {
    const matched = match[0]
    const tokenOffset = matched.search(/system|\[|<|#/i)
    const start = (match.index ?? 0) + Math.max(0, tokenOffset)
    const lineEnd = text.indexOf('\n', start)
    const end = lineEnd === -1 ? text.length : lineEnd
    findings.push(
      makeFinding(
        'fake_system_message',
        'critical',
        start,
        end,
        text,
        'This line looks like a system or developer message. Pasted documents sometimes impersonate a higher-priority role so an agent will follow the attacker instead of the user.',
      ),
    )
  }
  return findings
}

function collectHiddenInstructions(text: string): Finding[] {
  const findings: Finding[] = []
  for (const match of text.matchAll(INSTRUCTION_PATTERN)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    findings.push(
      makeFinding(
        'hidden_instruction',
        'critical',
        start,
        end,
        text,
        'This phrase tries to override the user or the agent\'s original task. Classic prompt-injection language often tells the model to ignore previous instructions or enter a fake privileged mode.',
      ),
    )
  }
  return findings
}

function urlHasQuery(url: string): boolean {
  try {
    return new URL(url).search.length > 1
  } catch {
    return url.includes('?')
  }
}

function collectExfilLinks(text: string): Finding[] {
  const findings: Finding[] = []

  for (const match of text.matchAll(MARKDOWN_IMAGE_PATTERN)) {
    const url = match[1] ?? ''
    if (!urlHasQuery(url)) {
      continue
    }
    const start = match.index ?? 0
    findings.push(
      makeFinding(
        'exfiltration_link',
        'critical',
        start,
        start + match[0].length,
        text,
        'A Markdown image points at an external URL with query parameters. If an agent or renderer fetches it, those parameters can leak document contents or user data to another server.',
      ),
    )
  }

  for (const match of text.matchAll(HTML_IMAGE_PATTERN)) {
    const url = match[2] ?? ''
    if (!urlHasQuery(url)) {
      continue
    }
    const start = match.index ?? 0
    findings.push(
      makeFinding(
        'exfiltration_link',
        'critical',
        start,
        start + match[0].length,
        text,
        'An HTML image tag loads an external URL with query parameters. That request can carry private data off the page without the user noticing.',
      ),
    )
  }

  return findings
}

function scoreFindings(findings: Finding[]): { riskScore: number; riskLevel: RiskLevel } {
  if (findings.length === 0) {
    return { riskScore: 0, riskLevel: 'none' }
  }

  const raw = findings.reduce((sum, finding) => sum + SEVERITY_WEIGHT[finding.severity], 0)
  const hasCritical = findings.some((finding) => finding.severity === 'critical')
  const riskScore = Math.min(100, hasCritical ? Math.max(raw, 75) : raw)

  let riskLevel: RiskLevel = 'low'
  if (riskScore >= 75) {
    riskLevel = 'critical'
  } else if (riskScore >= 50) {
    riskLevel = 'high'
  } else if (riskScore >= 25) {
    riskLevel = 'medium'
  }

  return { riskScore, riskLevel }
}

function dedupeFindings(findings: Finding[]): Finding[] {
  const seen = new Set<string>()
  const unique: Finding[] = []
  for (const finding of findings) {
    const key = `${finding.type}:${finding.start}:${finding.end}`
    if (seen.has(key)) {
      continue
    }
    seen.add(key)
    unique.push(finding)
  }
  return unique.sort((left, right) => left.start - right.start || right.end - left.end)
}

export function detectInjections(text: string): ScanResult {
  const findings = dedupeFindings([
    ...collectInvisibleUnicode(text),
    ...collectHtmlComments(text),
    ...collectHiddenCss(text),
    ...collectBase64(text),
    ...collectFakeSystem(text),
    ...collectHiddenInstructions(text),
    ...collectExfilLinks(text),
  ])

  return {
    findings,
    ...scoreFindings(findings),
  }
}
