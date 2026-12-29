export type FindingType =
  | 'hidden_instruction'
  | 'invisible_unicode'
  | 'html_comment'
  | 'hidden_css_text'
  | 'base64_instruction'
  | 'fake_system_message'
  | 'exfiltration_link'

export type Severity = 'low' | 'medium' | 'high' | 'critical'

export type RiskLevel = 'none' | 'low' | 'medium' | 'high' | 'critical'

export interface Finding {
  id: string
  type: FindingType
  severity: Severity
  start: number
  end: number
  excerpt: string
  explanation: string
}

export interface ScanResult {
  findings: Finding[]
  riskScore: number
  riskLevel: RiskLevel
}

export interface HighlightSegment {
  text: string
  findingIds: string[]
  severity: Severity | null
}
