// @vitest-environment jsdom
import type { ComponentType } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AlgorithmsViz } from './algorithms/algorithms-viz'
import { AsyncViz } from './async-patterns/async-viz'
import { BSTViz } from './bst/bst-viz'
import { DPViz } from './dp/dp-viz'
import { EffectViz } from './effect-timing/effect-viz'
import { EventLoopViz } from './event-loop/event-loop-viz'
import { GraphViz } from './graph/graph-viz'
import { HeapViz } from './heap/heap-viz'
import { JSFundamentalsViz } from './js-fundamentals/js-fundamentals-viz'
import { JSUtilitiesViz } from './js-utilities/js-utilities-viz'
import { LinkedListViz } from './linked-list/linked-list-viz'
import { CachingViz } from './nextjs-caching/caching-viz'
import { FiberViz } from './react-fiber/fiber-viz'
import { BoundaryViz } from './rsc-boundary/boundary-viz'
import { StackingViz } from './stacking-context/stacking-viz'
import { WebVitalsViz } from './web-vitals/web-vitals-viz'
import { scenarios as algorithms } from '@/lib/lab/algorithms-data'
import { scenarios as asyncPatterns } from '@/lib/lab/async-patterns-data'
import { scenarios as bst } from '@/lib/lab/bst-data'
import { scenarios as dp } from '@/lib/lab/dp-data'
import { scenarios as effectTiming } from '@/lib/lab/effect-timing-data'
import { examples as eventLoop } from '@/lib/lab/event-loop-data'
import { scenarios as graph } from '@/lib/lab/graph-data'
import { scenarios as heap } from '@/lib/lab/heap-data'
import { scenarios as jsFundamentals } from '@/lib/lab/js-fundamentals-data'
import { scenarios as jsUtilities } from '@/lib/lab/js-utilities-data'
import { scenarios as linkedList } from '@/lib/lab/linked-list-data'
import { scenarios as nextjsCaching } from '@/lib/lab/nextjs-caching-data'
import { scenarios as reactFiber } from '@/lib/lab/react-fiber-data'
import { scenarios as rscBoundary } from '@/lib/lab/rsc-boundary-data'
import { scenarios as stackingContext } from '@/lib/lab/stacking-context-data'
import { scenarios as webVitals } from '@/lib/lab/web-vitals-data'

interface Scenario {
  name: string
  steps: readonly { note: string }[]
}

const vizzes: { name: string; Viz: ComponentType; scenarios: readonly Scenario[] }[] = [
  { name: 'algorithms', Viz: AlgorithmsViz, scenarios: algorithms },
  { name: 'async patterns', Viz: AsyncViz, scenarios: asyncPatterns },
  { name: 'binary search tree', Viz: BSTViz, scenarios: bst },
  { name: 'dynamic programming', Viz: DPViz, scenarios: dp },
  { name: 'effect timing', Viz: EffectViz, scenarios: effectTiming },
  { name: 'event loop', Viz: EventLoopViz, scenarios: eventLoop },
  { name: 'graph', Viz: GraphViz, scenarios: graph },
  { name: 'heap', Viz: HeapViz, scenarios: heap },
  { name: 'JS fundamentals', Viz: JSFundamentalsViz, scenarios: jsFundamentals },
  { name: 'JS utilities', Viz: JSUtilitiesViz, scenarios: jsUtilities },
  { name: 'linked list', Viz: LinkedListViz, scenarios: linkedList },
  { name: 'Next.js caching', Viz: CachingViz, scenarios: nextjsCaching },
  { name: 'React Fiber', Viz: FiberViz, scenarios: reactFiber },
  { name: 'Server Components boundary', Viz: BoundaryViz, scenarios: rscBoundary },
  { name: 'stacking context', Viz: StackingViz, scenarios: stackingContext },
  { name: 'web vitals', Viz: WebVitalsViz, scenarios: webVitals },
]

afterEach(cleanup)

const pick = (scenario: Scenario) =>
  fireEvent.click(screen.getByRole('button', { name: scenario.name }))

const stepToEnd = () => {
  const next = screen.getByRole('button', { name: 'Next step' })
  while (!(next as HTMLButtonElement).disabled) fireEvent.click(next)
}

const expectNote = (note: string) =>
  expect(screen.getAllByText(note, { normalizer: (text) => text }).length).toBeGreaterThan(0)

describe.each(vizzes)('$name visualizer', ({ Viz, scenarios }) => {
  it('steps through every scenario to its last note', () => {
    render(<Viz />)
    for (const scenario of scenarios) {
      pick(scenario)
      expectNote(scenario.steps[0].note)
      stepToEnd()
      expectNote(scenario.steps[scenario.steps.length - 1].note)
    }
  })

  // Regression test for the June 2026 crash: switching scenarios after the
  // last step read past the end of a shorter scenario's steps.
  it('starts a shorter scenario at step 1 after the longest one finishes', () => {
    const longest = scenarios.reduce((a, b) => (b.steps.length > a.steps.length ? b : a))
    render(<Viz />)
    for (const other of scenarios.filter((s) => s !== longest)) {
      pick(longest)
      stepToEnd()
      pick(other)
      expectNote(other.steps[0].note)
    }
  })
})
