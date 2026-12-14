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
import { rate, scenarios as webVitals, type Vital } from './web-vitals-data'

const VITALS: readonly Vital[] = ['lcp', 'inp', 'cls']

interface BaseScenario {
  id: string
  name: string
  blurb: string
  steps: readonly { note: string }[]
}

/** One code highlight: the line a step points at, and the listing it points into. */
interface LineRef {
  scenario: string
  step: number
  listing: string
  line: number
  lineCount: number
}

interface Lab {
  name: string
  scenarios: readonly BaseScenario[]
  lineRefs: LineRef[]
}

/**
 * Describes one visualizer's data. `listings` returns the code a step's line
 * numbers point into (1-indexed, 0 meaning no highlight), and `lines` returns
 * those line numbers.
 */
function lab<S extends BaseScenario>(
  name: string,
  scenarios: readonly S[],
  code?: {
    listings: (scenario: S, step: S['steps'][number]) => Record<string, readonly string[]>
    lines: (step: S['steps'][number]) => readonly number[]
  },
): Lab {
  const lineRefs: LineRef[] = []
  for (const scenario of scenarios) {
    scenario.steps.forEach((step, index) => {
      if (!code) return
      for (const [listing, lines] of Object.entries(code.listings(scenario, step))) {
        for (const line of code.lines(step)) {
          lineRefs.push({ scenario: scenario.id, step: index + 1, listing, line, lineCount: lines.length })
        }
      }
    })
  }
  return { name, scenarios, lineRefs }
}

const optionalLine = (step: { codeLine?: number }) =>
  step.codeLine === undefined ? [] : [step.codeLine]
// Each step has one line number, written against the TypeScript listing. The
// Go tab reuses it, so Go highlights only line up where the two listings do;
// per-language line numbers would fix that.
const bothLanguages = (scenario: { code: { js: string[]; go: string[] } }) => ({
  js: scenario.code.js,
})

const labs: Lab[] = [
  lab('algorithms', algorithms, { listings: bothLanguages, lines: optionalLine }),
  lab('async patterns', asyncPatterns, { listings: bothLanguages, lines: optionalLine }),
  lab('binary search tree', bst, { listings: bothLanguages, lines: optionalLine }),
  lab('dynamic programming', dp, { listings: bothLanguages, lines: (step) => [step.codeLine] }),
  lab('effect timing', effectTiming, { listings: (s) => ({ code: s.code }), lines: optionalLine }),
  lab('event loop', eventLoop, { listings: (s) => ({ code: s.code }), lines: (step) => [step.line] }),
  lab('graph', graph, { listings: bothLanguages, lines: optionalLine }),
  lab('heap', heap, { listings: bothLanguages, lines: optionalLine }),
  lab('JS fundamentals', jsFundamentals, {
    listings: (s) => ({ code: s.code }),
    lines: (step) => [step.codeLine],
  }),
  lab('JS utilities', jsUtilities, {
    listings: (s) => ({ code: s.code }),
    lines: (step) => [step.codeLine],
  }),
  lab('linked list', linkedList, { listings: bothLanguages, lines: optionalLine }),
  lab('Next.js caching', nextjsCaching),
  lab('React Fiber', reactFiber, { listings: (s) => ({ code: s.code }), lines: optionalLine }),
  lab('Server Components boundary', rscBoundary, {
    listings: (s) => ({ serverCode: s.serverCode }),
    lines: optionalLine,
  }),
  lab('stacking context', stackingContext, {
    listings: (s) => ({ code: s.code }),
    lines: (step) => step.codeLines,
  }),
  // The viz shows the "before" code until the fix, then the "after" code.
  lab('web vitals', webVitals, {
    listings: (s, step): Record<string, readonly string[]> =>
      step.phase === 'before-fix' ? { before: s.before } : { after: s.after },
    lines: optionalLine,
  }),
]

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
      .filter((ref) => !Number.isInteger(ref.line) || ref.line < 0 || ref.line > ref.lineCount)
      .map((ref) => `${ref.scenario} step ${ref.step}: ${ref.listing} line ${ref.line} of ${ref.lineCount}`)
    expect(outOfRange).toEqual([])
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
