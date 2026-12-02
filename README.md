# FlagRunner

A browser runner where every feature flag is a live mechanic that reshapes the track, obstacles, and score — not a decoration.

![FlagRunner desktop](docs/screenshots/desktop.png)

![FlagRunner mobile](docs/screenshots/mobile.png)

## Why it is better

| | FlagRunner | Generic endless runners | Flag-toggle demos | Docs-first repos |
|---|---|---|---|---|
| Flags are the core verb | ✅ Toggle mid-run to change speed, gravity, lane, density | ❌ Settings, not mechanics | ⚠️ Toggles, but no gameplay | ❌ Docs only |
| Deterministic replay | ✅ Seeded runs + serialized replay | ❌ | ❌ | ❌ |
| Testable pure core | ✅ DOM-free TypeScript | ❌ | ❌ | ❌ |
| Score/risk tied to flags | ✅ | ❌ | ❌ | ❌ |
| Plugin-ready | ✅ `createPlugin()` entry point | ❌ | ❌ | ❌ |

## Features

- **Flag-driven path** — toggling a flag changes lane, speed, gravity, or obstacle density mid-run
- **Deterministic seeded runs** — replay and run history, serializable
- **Flag state machine** — presets, cooldowns, visual state changes
- **Score/risk model** — tied to active flags, not just distance
- **Keyboard/touch controls** — plus accessibility-friendly flag readouts (`aria-live`, `aria-pressed`)
- **Local-only persistence** — localStorage + exportable run JSON
- **Plugin API** — pure TypeScript core with zero DOM dependency

## Install & run

```bash
npm install
npm run dev      # local dev server (Vite)
npm test         # run the Vitest suite
npm run build    # typecheck + production build into dist/
npm run preview  # preview the production build
```

## How to play

- **Space / ↑ / tap / swipe up** — jump
- **← / → / swipe left/right** — change lane
- **1–4** — toggle flags (Speed Boost, Gravity Well, Lane Shift, Obstacle Surge)
- Flags have cooldowns; toggling during cooldown is rejected.
- Score and risk are computed from active flags, not just distance.
- Runs are deterministic for a given seed; replay and history are stored locally.

## Project layout

```
src/core/    Pure TypeScript engine — no DOM/canvas imports.
  flags.ts     flag definitions + state machine (cooldowns, effects)
  runner.ts    createGame / step / toggleFlagInState
  rng.ts       seeded RNG (serializable state)
  replay.ts    deterministic replay recording/serialization
  scoring.ts   risk + score model, run summaries
  history.ts   local run history helpers (capped)
  export.ts    versioned run/history JSON export/import
  index.ts     core entry point
src/ui/      DOM/canvas rendering, HUD, storage, a11y helpers
src/main.ts   app bootstrap (UI only)
src/plugin.ts DOM-free plugin entry point wrapping the core
```

## Core API (pure)

```ts
import { createGame, step, toggleFlagInState, serializeRun, deserializeRun } from './src/core'

let state = createGame({ seed: 42 })
state = step(state, { jump: true }, 16)
state = toggleFlagInState(state, 'speed')
const json = serializeRun(state)
const restored = deserializeRun(json)
```

## Plugin wrapping guide

The core is DOM-free, so it can be mounted anywhere. `src/plugin.ts` exports a `createPlugin()` that bundles the whole API:

```ts
// Plain Node (Node >= 22.6 with --experimental-strip-types, or any bundler):
import { createPlugin } from 'flagrunner/plugin'

const plugin = createPlugin()
let state = plugin.createGame({ seed: 1234 })
state = plugin.step(state, { laneDelta: 1 }, 16)
state = plugin.toggleFlag(state, 'gravity')
const record = plugin.summarize(state)   // RunRecord
const json = plugin.exportRun(state)     // versioned JSON
const history = plugin.importHistory(plugin.exportHistory([record]))
```

The package ships TypeScript source (`.ts`) with an `exports` map, so plain Node with type-stripping (`node --experimental-strip-types`) and bundlers can both import it directly. No build step is required to consume the plugin.

To wrap it in another page/engine:

1. Import `./src/core` (or `flagrunner/plugin`) — no DOM needed.
2. Supply your own renderer: read `state` each tick (`state.lane`, `state.playerY`, `state.obstacles`, `state.flags`, `state.score`, `state.risk`) and draw it however you like.
3. Feed input via `step(state, { jump, laneDelta }, dtMs)` and toggle flags via `toggleFlagInState(state, id)`.
4. Persist via `serializeRun` / `exportRun` / `exportHistory`; restore via `deserializeRun` / `importRun` / `importHistory`.
5. For deterministic replay, use `createReplay` / `recordInput` / `recordToggle` / `replay` / `serializeReplay`.

The plugin entry point (`src/plugin.ts`) is covered by `src/plugin.test.ts` as a smoke test for external import.

## Accessibility & motion

- Flag readouts are exposed via `aria-live` status lines and `aria-pressed` toggle buttons.
- A reduced-motion toggle (and `prefers-reduced-motion` detection) disables transitions/animations and shows a badge on canvas.

## Data & privacy

Everything is local: run history and settings live in `localStorage`; runs/history can be exported as JSON and re-imported. No network calls, no paid services.
