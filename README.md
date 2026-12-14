# Rakibul Hasan: portfolio and Frontend Lab

Personal site of Rakibul Hasan, Senior Frontend Engineer (React, Next.js, TypeScript).
The home page covers experience and projects; the part worth opening is **`/lab`**.

## Frontend Lab

`/lab` is a set of 16 step-through visualizers for how React, Next.js and the
browser actually behave. Each one runs concrete scenarios you can step through,
with the code on one side and the runtime state on the other.

### React, Next.js and the browser

| Route | What it shows |
|---|---|
| `/lab/event-loop` | Call stack, microtask queue and macrotask queue, stepped through real code |
| `/lab/nextjs-caching` | Router cache, Full Route cache, request memoization and Data Cache: what hits each layer and what invalidates it |
| `/lab/react-fiber` | Which nodes re-render on `setState`, and how `React.memo` and `useCallback` change the cascade |
| `/lab/rsc-boundary` | What crosses the server-to-client wire in React Server Components, what gets rejected, and the payload shape |
| `/lab/effect-timing` | Where `useEffect` and `useLayoutEffect` fire, and the flicker that justifies the layout one |
| `/lab/stacking-context` | Why `z-index: 9999` doesn't work: four scenarios and the portal fix |
| `/lab/web-vitals` | Before/after walkthroughs for LCP, INP and CLS: the cause and the canonical fix |

### JavaScript and interview patterns

| Route | What it shows |
|---|---|
| `/lab/js-fundamentals` | Closures, currying, hoisting, `this` binding, the prototype chain |
| `/lab/js-utilities` | `deepClone`, `memoize`, LRU cache, Event Emitter |
| `/lab/async-patterns` | Debounce, throttle, `Promise.all`, `Promise.race`, a concurrency pool, `AbortController` |
| `/lab/algorithms` | Sliding window, two pointers, binary search, BFS, DFS, hashmap, Kadane, merge sort |
| `/lab/linked-list` | Insert, delete, reverse, Floyd's cycle detection |
| `/lab/bst` | Build, search, in-order traversal, the two-children delete case |
| `/lab/heap` | Sift up and down, O(n) heapify, top-K with a min-heap |
| `/lab/graph` | BFS, DFS, Kahn's topological sort, 3-color cycle detection |
| `/lab/dp` | Climbing stairs, house robber, edit distance, filled cell by cell |

The data-structure visualizers show each operation in both TypeScript and Go.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion,
react-hook-form + zod for the contact form, react-resizable-panels for the lab layout.

The fonts (Playfair Display, JetBrains Mono, Outfit) are stored in `app/fonts`
and loaded with `next/font/local`, so a build never calls Google Fonts. Their
SIL Open Font Licenses sit beside them.

## Structure

| Path | Contents |
|---|---|
| `app/lab/*` | One route per visualizer |
| `components/lab/*` | The visualizers, plus the shared `viz-shell` and `viz-card` |
| `app/api/contact` | Contact form endpoint, forwarded to an n8n webhook (see `N8N_SETUP.md`) |

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000/lab.

## Tests

```bash
npm test            # Vitest
npm run typecheck   # route types, then tsc --noEmit
npm run lint
```

- `lib/lab/scenarios.test.ts` checks every visualizer's data: each scenario
  has steps with notes, and every code highlight points at a real line of
  code (not a blank line or a comment), in both the TypeScript and Go tabs.
  It also covers the two pure helpers, `layoutTree` and the Web Vitals `rate`
  thresholds.
- `components/lab/code-highlight.test.tsx` steps through the seven
  two-language visualizers and checks the running line in each tab.
- `components/lab/scenario-switching.test.tsx` renders all 16 visualizers,
  steps through every scenario, and switches scenario after the last step:
  the case that used to crash.
- `app/opengraph-image.test.ts` renders the link-preview image and checks it
  is a 1200×630 PNG. A layout mistake there doesn't fail the build; the image
  is just served empty.

CI runs lint, types, tests and a production build on every push to `main` and
every pull request.
