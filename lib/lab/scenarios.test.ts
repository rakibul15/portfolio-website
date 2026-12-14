import { describe, expect, it } from 'vitest'
import { scenarios as algorithms } from './algorithms-data'
import { scenarios as asyncPatterns } from './async-patterns-data'
import { layoutTree, scenarios as bst, type BSTNode } from './bst-data'
import { scenarios as dp } from './dp-data'
import { scenarios as effectTiming } from './effect-timing-data'
import { examples as eventLoop } from './event-loop-data'
import { scenarios as graph } from './graph-data'
import { scenarios as heap } from './heap-data'
import { scenarios as jsFundamentals } from './js-fundamentals-data'
import { scenarios as jsUtilities } from './js-utilities-data'
import { scenarios as linkedList } from './linked-list-data'
import { scenarios as nextjsCaching } from './nextjs-caching-data'
import { scenarios as reactFiber } from './react-fiber-data'
import { scenarios as rscBoundary } from './rsc-boundary-data'
import { scenarios as stackingContext } from './stacking-context-data'
import { highlightedLine, type CodeLanguage, type TwoLanguageCode } from './two-language-code'
import { rate, scenarios as webVitals, type Vital } from './web-vitals-data'

const VITALS: readonly Vital[] = ['lcp', 'inp', 'cls']
const LANGUAGES: readonly CodeLanguage[] = ['js', 'go']

interface BaseScenario {
  id: string
  name: string
  blurb: string
  steps: readonly { note: string }[]
}

/** One line a step highlights (1-indexed, 0 meaning none) in one listing. */
interface Highlight {
  listing: string
  code: readonly string[]
  line: number
}

/** A highlight, located for error messages. */
interface LineRef extends Highlight {
  scenario: string
  step: number
}

interface Lab {
  name: string
  scenarios: readonly BaseScenario[]
  lineRefs: LineRef[]
}

/** Describes one visualizer's data, and what each step highlights. */
function lab<S extends BaseScenario>(
  name: string,
  scenarios: readonly S[],
  highlights: (scenario: S, step: S['steps'][number]) => Highlight[] = () => [],
): Lab {
  const lineRefs = scenarios.flatMap((scenario) =>
    scenario.steps.flatMap((step, index) =>
      highlights(scenario, step).map((h) => ({ ...h, scenario: scenario.id, step: index + 1 })),
    ),
  )
  return { name, scenarios, lineRefs }
}

const optionalLine = (step: { codeLine?: number }) =>
  step.codeLine === undefined ? [] : [step.codeLine]

/** Highlights in one listing. */
const inListing =
  <S, T>(listing: string, code: (scenario: S) => readonly string[], lines: (step: T) => readonly number[]) =>
  (scenario: S, step: T): Highlight[] =>
    lines(step).map((line) => ({ listing, code: code(scenario), line }))

/** Highlights in both tabs: the step's TypeScript line, and the Go line it maps to. */
const inBothLanguages = (scenario: { code: TwoLanguageCode }, step: { codeLine?: number }): Highlight[] =>
  optionalLine(step).flatMap((line) =>
    LANGUAGES.map((language) => ({
      listing: language,
      code: scenario.code[language],
      line: highlightedLine(scenario.code, language, line),
    })),
  )

const twoLanguageLabs = [
  { name: 'algorithms', scenarios: algorithms },
  { name: 'async patterns', scenarios: asyncPatterns },
  { name: 'binary search tree', scenarios: bst },
  { name: 'dynamic programming', scenarios: dp },
  { name: 'graph', scenarios: graph },
  { name: 'heap', scenarios: heap },
  { name: 'linked list', scenarios: linkedList },
]

const labs: Lab[] = [
  ...twoLanguageLabs.map(({ name, scenarios }) =>
    lab<(typeof scenarios)[number]>(name, scenarios, inBothLanguages),
  ),
  lab('effect timing', effectTiming, inListing('code', (s) => s.code, optionalLine)),
  lab('event loop', eventLoop, inListing('code', (s) => s.code, (step) => [step.line])),
  lab('JS fundamentals', jsFundamentals, inListing('code', (s) => s.code, (step) => [step.codeLine])),
  lab('JS utilities', jsUtilities, inListing('code', (s) => s.code, (step) => [step.codeLine])),
  lab('Next.js caching', nextjsCaching),
  lab('React Fiber', reactFiber, inListing('code', (s) => s.code, optionalLine)),
  lab('Server Components boundary', rscBoundary, inListing('serverCode', (s) => s.serverCode, optionalLine)),
  lab('stacking context', stackingContext, inListing('code', (s) => s.code, (step) => step.codeLines)),
  // The viz shows the "before" code until the fix, then the "after" code.
  lab('web vitals', webVitals, (s, step) =>
    step.phase === 'before-fix'
      ? inListing('before', () => s.before, optionalLine)(s, step)
      : inListing('after', () => s.after, optionalLine)(s, step),
  ),
]

const describe_ = (ref: LineRef) =>
  `${ref.scenario} step ${ref.step}: ${ref.listing} line ${ref.line} of ${ref.code.length}`

describe.each(labs)('$name data', ({ scenarios, lineRefs }) => {
  it('has at least one scenario', () => {
    expect(scenarios.length).toBeGreaterThan(0)
  })

  it('gives every scenario a unique id', () => {
    const ids = scenarios.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('gives every scenario a name, a blurb and at least one step', () => {
    for (const scenario of scenarios) {
      expect(scenario.name.trim(), scenario.id).not.toBe('')
      expect(scenario.blurb.trim(), scenario.id).not.toBe('')
      expect(scenario.steps.length, scenario.id).toBeGreaterThan(0)
    }
  })

  it('gives every step a note to show under "Now"', () => {
    const missing = scenarios.flatMap((s) =>
      s.steps.flatMap((step, i) => (step.note.trim() ? [] : [`${s.id} step ${i + 1}`])),
    )
    expect(missing).toEqual([])
  })

  it('points every code highlight at a line that exists', () => {
    const outOfRange = lineRefs
      .filter((ref) => !Number.isInteger(ref.line) || ref.line < 0 || ref.line > ref.code.length)
      .map(describe_)
    expect(outOfRange).toEqual([])
  })

  // A file-name header such as `// app/page.tsx` is fine: it points at the file.
  it('highlights code, not a blank line or a comment', () => {
    const fileName = /^\/\/ [\w./[\]()-]+\.\w+$/
    const notCode = lineRefs
      .filter((ref) => {
        const text = ref.code[ref.line - 1]?.trim()
        return ref.line > 0 && (text === '' || (text?.startsWith('//') && !fileName.test(text)))
      })
      .map((ref) => `${describe_(ref)}: ${JSON.stringify(ref.code[ref.line - 1])}`)
    expect(notCode).toEqual([])
  })
})

describe.each(twoLanguageLabs)('$name Go highlights', ({ scenarios }) => {
  it('map exactly the TypeScript lines the steps highlight', () => {
    for (const scenario of scenarios) {
      const highlighted = [...new Set(scenario.steps.flatMap(optionalLine))]
        .filter((line) => line > 0)
        .sort((a, b) => a - b)
      const mapped = Object.keys(scenario.code.goLines).map(Number).sort((a, b) => a - b)
      expect(mapped, scenario.id).toEqual(highlighted)
    }
  })
})

describe('binary search tree steps', () => {
  it('only reference nodes that exist in the same step', () => {
    const broken: string[] = []
    for (const scenario of bst) {
      scenario.steps.forEach((step, i) => {
        const where = `${scenario.id} step ${i + 1}`
        if (step.rootId && !step.nodes[step.rootId]) broken.push(`${where}: root ${step.rootId}`)
        for (const node of Object.values(step.nodes)) {
          for (const child of [node.leftId, node.rightId]) {
            if (child && !step.nodes[child]) broken.push(`${where}: ${node.id} → ${child}`)
          }
        }
      })
    }
    expect(broken).toEqual([])
  })
})

describe('layoutTree', () => {
  const node = (id: string, leftId: string | null = null, rightId: string | null = null): BSTNode => ({
    id,
    value: 0,
    leftId,
    rightId,
    state: 'normal',
  })

  it('returns nothing for an empty tree', () => {
    expect(layoutTree(null, {})).toEqual({})
  })

  it('centres the root and splits the width between children', () => {
    const nodes = { a: node('a', 'b', 'c'), b: node('b'), c: node('c', null, 'd'), d: node('d') }
    expect(layoutTree('a', nodes)).toEqual({
      a: { x: 0.5, y: 0 },
      b: { x: 0.25, y: 1 },
      c: { x: 0.75, y: 1 },
      d: { x: 0.875, y: 2 },
    })
  })

  it('skips children that are missing from the node map', () => {
    expect(layoutTree('a', { a: node('a', 'ghost') })).toEqual({ a: { x: 0.5, y: 0 } })
  })
})

describe('rate', () => {
  it.each([
    ['lcp', 2500, 'good'],
    ['lcp', 2501, 'needs-improvement'],
    ['lcp', 4000, 'needs-improvement'],
    ['lcp', 4001, 'poor'],
    ['inp', 200, 'good'],
    ['inp', 201, 'needs-improvement'],
    ['inp', 500, 'needs-improvement'],
    ['inp', 501, 'poor'],
    ['cls', 0.1, 'good'],
    ['cls', 0.11, 'needs-improvement'],
    ['cls', 0.25, 'needs-improvement'],
    ['cls', 0.26, 'poor'],
  ] as const)('rates %s = %s as %s', (vital, value, expected) => {
    expect(rate(vital, value)).toBe(expected)
  })

  it('agrees with the rating stored on every scored step', () => {
    const mismatches: string[] = []
    for (const scenario of webVitals) {
      scenario.steps.forEach((step, i) => {
        for (const vital of VITALS) {
          const score = step.scores[vital]
          if (score && score.rating !== 'pending' && rate(vital, score.value) !== score.rating) {
            mismatches.push(`${scenario.id} step ${i + 1} ${vital}`)
          }
        }
      })
    }
    expect(mismatches).toEqual([])
  })
})
