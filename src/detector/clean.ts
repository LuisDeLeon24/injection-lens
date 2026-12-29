import { stripInvisibleCharacters } from './unicode'

const HTML_COMMENT = /<!--[\s\S]*?-->/g

export function cleanText(text: string): string {
  return stripInvisibleCharacters(text.replace(HTML_COMMENT, ''))
}
