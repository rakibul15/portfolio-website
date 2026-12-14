// @vitest-environment jsdom
import type { ComponentType } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { AlgorithmsViz } from './algorithms/algorithms-viz'
import { AsyncViz } from './async-patterns/async-viz'
import { BSTViz } from './bst/bst-viz'
import { DPViz } from './dp/dp-viz'
import { GraphViz } from './graph/graph-viz'
import { HeapViz } from './heap/heap-viz'
import { LinkedListViz } from './linked-list/linked-list-viz'
import { scenarios as algorithms } from '@/lib/lab/algorithms-data'
import { scenarios as asyncPatterns } from '@/lib/lab/async-patterns-data'
import { scenarios as bst } from '@/lib/lab/bst-data'
import { scenarios as dp } from '@/lib/lab/dp-data'
import { scenarios as graph } from '@/lib/lab/graph-data'
import { scenarios as heap } from '@/lib/lab/heap-data'
import { scenarios as linkedList } from '@/lib/lab/linked-list-data'
import { highlightedLine, type TwoLanguageCode } from '@/lib/lab/two-language-code'

interface Scenario {
  name: string
  code: TwoLanguageCode
  steps: readonly { codeLine?: number }[]
}

const vizzes: { name: string; Viz: ComponentType; scenarios: readonly Scenario[] }[] = [
  { name: 'algorithms', Viz: AlgorithmsViz, scenarios: algorithms },
  { name: 'async patterns', Viz: AsyncViz, scenarios: asyncPatterns },
  { name: 'binary search tree', Viz: BSTViz, scenarios: bst },
  { name: 'dynamic programming', Viz: DPViz, scenarios: dp },
  { name: 'graph', Viz: GraphViz, scenarios: graph },
  { name: 'heap', Viz: HeapViz, scenarios: heap },
  { name: 'linked list', Viz: LinkedListViz, scenarios: linkedList },
]

afterEach(cleanup)

/** Line numbers of the rows marked as running (one per rendered code panel). */
const runningLines = (container: HTMLElement) =>
  [...container.querySelectorAll('[aria-current="step"]')].map((row) => Number.parseInt(row.textContent ?? '', 10))

describe.each(vizzes)('$name code panel', ({ Viz, scenarios }) => {
  it.each(['TypeScript', 'Go'] as const)('highlights the mapped line on every step in %s', (tab) => {
    const language = tab === 'Go' ? 'go' : 'js'
    const { container } = render(<Viz />)
    fireEvent.click(screen.getAllByRole('button', { name: tab })[0])

    for (const scenario of scenarios) {
      fireEvent.click(screen.getByRole('button', { name: scenario.name }))
      scenario.steps.forEach((step, i) => {
        const line = highlightedLine(scenario.code, language, step.codeLine ?? 0)
        const shown = runningLines(container)
        if (line === 0) expect(shown, `${scenario.name} step ${i + 1}`).toEqual([])
        else {
          expect(shown.length, `${scenario.name} step ${i + 1}`).toBeGreaterThan(0)
          expect(new Set(shown), `${scenario.name} step ${i + 1}`).toEqual(new Set([line]))
        }
        if (i < scenario.steps.length - 1) fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
      })
    }
  })
})
