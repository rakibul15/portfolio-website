export type CodeLanguage = 'js' | 'go'

/** A listing the data-structure visualizers show in both TypeScript and Go. */
export interface TwoLanguageCode {
  js: string[]
  go: string[]
  /**
   * Steps store TypeScript line numbers. The Go listing is laid out
   * differently, so this gives the Go line to highlight for each TypeScript
   * line a step can highlight. 0 means Go has no matching line.
   */
  goLines: Record<number, number>
}

/** The line to highlight in `language` for a step at TypeScript line `jsLine` (0 = none). */
export function highlightedLine(code: TwoLanguageCode, language: CodeLanguage, jsLine: number): number {
  if (language === 'js' || jsLine === 0) return jsLine
  return code.goLines[jsLine] ?? 0
}
