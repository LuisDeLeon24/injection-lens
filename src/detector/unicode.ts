const INVISIBLE_CODE_POINTS = new Set<number>([
  0x00ad, // soft hyphen
  0x034f, // combining grapheme joiner
  0x061c, // arabic letter mark
  0x115f, // hangul choseong filler
  0x1160, // hangul jungseong filler
  0x17b4, // khmer vowel inherent aq
  0x17b5, // khmer vowel inherent aa
  0x180e, // mongolian vowel separator
  0x200b, // zero width space
  0x200c, // zero width non-joiner
  0x200d, // zero width joiner
  0x200e, // left-to-right mark
  0x200f, // right-to-left mark
  0x202a, // left-to-right embedding
  0x202b, // right-to-left embedding
  0x202c, // pop directional formatting
  0x202d, // left-to-right override
  0x202e, // right-to-left override
  0x2060, // word joiner
  0x2061, // function application
  0x2062, // invisible times
  0x2063, // invisible separator
  0x2064, // invisible plus
  0x2066, // left-to-right isolate
  0x2067, // right-to-left isolate
  0x2068, // first strong isolate
  0x2069, // pop directional isolate
  0x206a, // inhibit symmetric swapping
  0x206b, // activate symmetric swapping
  0x206c, // inhibit arabic form shaping
  0x206d, // activate arabic form shaping
  0x206e, // national digit shapes
  0x206f, // nominal digit shapes
  0xfeff, // zero width no-break space / BOM
  0xffa0, // halfwidth hangul filler
])

export function isInvisibleCodePoint(codePoint: number): boolean {
  if (INVISIBLE_CODE_POINTS.has(codePoint)) {
    return true
  }
  // Unicode tag characters can hide ASCII payloads in otherwise normal text.
  return codePoint >= 0xe0000 && codePoint <= 0xe007f
}

export function decodeUnicodeTags(text: string): string {
  let decoded = ''
  for (const char of text) {
    const codePoint = char.codePointAt(0)
    if (codePoint === undefined) {
      continue
    }
    if (codePoint >= 0xe0020 && codePoint <= 0xe007e) {
      decoded += String.fromCodePoint(codePoint - 0xe0000)
    }
  }
  return decoded
}

export function visibleExcerpt(text: string): string {
  const decoded = decodeUnicodeTags(text)
  if (decoded) {
    return `Hidden payload: ${decoded}`
  }

  let excerpt = ''
  let invisibleCount = 0
  for (const char of text) {
    const codePoint = char.codePointAt(0)
    if (codePoint === undefined) {
      continue
    }
    if (isInvisibleCodePoint(codePoint)) {
      invisibleCount += 1
    } else if (char === '\n') {
      excerpt += '↵'
    } else {
      excerpt += char
    }
  }

  if (invisibleCount > 0 && excerpt.length === 0) {
    excerpt = `${invisibleCount} invisible character${invisibleCount === 1 ? '' : 's'}`
  } else if (invisibleCount > 0) {
    excerpt += ` (+${invisibleCount} invisible)`
  }

  return excerpt.length > 180 ? `${excerpt.slice(0, 177)}...` : excerpt
}

export function stripInvisibleCharacters(text: string): string {
  let cleaned = ''
  for (const char of text) {
    const codePoint = char.codePointAt(0)
    if (codePoint === undefined || !isInvisibleCodePoint(codePoint)) {
      cleaned += char
    }
  }
  return cleaned
}
