import { describe, expect, it } from 'vitest'
import { buildHighlightSegments } from './highlight'
import type { Finding } from './types'

const finding = (start: number, end: number, severity: Finding['severity']): Finding => ({
  id: `${start}-${end}`,
  type: 'hidden_instruction',
  severity,
  start,
  end,
  excerpt: '',
  explanation: 'Example finding used only to test highlighting.',
})

describe('buildHighlightSegments', () => {
  it('returns a single plain segment when there are no findings', () => {
    expect(buildHighlightSegments('hello', [])).toEqual([
      { text: 'hello', findingIds: [], severity: null },
    ])
  })

  it('splits text around a finding span', () => {
    const segments = buildHighlightSegments('abcdef', [finding(2, 4, 'high')])
    expect(segments).toEqual([
      { text: 'ab', findingIds: [], severity: null },
      { text: 'cd', findingIds: ['2-4'], severity: 'high' },
      { text: 'ef', findingIds: [], severity: null },
    ])
  })

  it('keeps the highest severity when findings overlap', () => {
    const segments = buildHighlightSegments('abcdef', [
      finding(1, 5, 'medium'),
      finding(2, 4, 'critical'),
    ])
    const overlap = segments.find((segment) => segment.text === 'cd')
    expect(overlap?.severity).toBe('critical')
    expect(overlap?.findingIds).toEqual(['1-5', '2-4'])
  })
})
