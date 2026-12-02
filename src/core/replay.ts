// Deterministic seeded run recording and replay. Pure, no DOM.
import { createGame, step, toggleFlagInState, type RunnerState, type Input, type GameConfig } from './runner.ts'
import type { FlagId } from './flags.ts'

export type ReplayEvent =
  | { t: number; type: 'input'; input: Input }
  | { t: number; type: 'toggle'; flag: FlagId }

export type Replay = {
  version: 1
  seed: number
  dtMs: number
  config: GameConfig
  events: ReplayEvent[]
  ticks?: number // total steps to run; defaults to last event tick + 1
}

export function createReplay(config: GameConfig, dtMs = 100, ticks?: number): Replay {
  return { version: 1, seed: config.seed >>> 0, dtMs, config: { ...config, seed: config.seed >>> 0 }, events: [], ticks }
}

export function recordInput(replay: Replay, t: number, input: Input): Replay {
  return { ...replay, events: [...replay.events, { t, type: 'input', input }] }
}

export function recordToggle(replay: Replay, t: number, flag: FlagId): Replay {
  return { ...replay, events: [...replay.events, { t, type: 'toggle', flag }] }
}

export function replay(replay: Replay): RunnerState {
  let state = createGame(replay.config)
  const events = [...replay.events].sort((a, b) => a.t - b.t)
  const maxT = replay.ticks != null ? (replay.ticks - 1) * replay.dtMs : (events.length ? events[events.length - 1].t : 0)
  let idx = 0
  let t = 0
  while (state.status === 'running' && t <= maxT) {
    // apply toggles scheduled at this tick
    while (idx < events.length && events[idx].t <= t) {
      const e = events[idx++]
      if (e.type === 'toggle') state = toggleFlagInState(state, e.flag)
    }
    // collect inputs scheduled at this tick
    const tickInput: Input = {}
    for (const e of events) {
      if (e.t === t && e.type === 'input') {
        if (e.input.jump) tickInput.jump = true
        if (e.input.laneDelta) tickInput.laneDelta = (tickInput.laneDelta ?? 0) + e.input.laneDelta
      }
    }
    state = step(state, tickInput, replay.dtMs)
    t += replay.dtMs
  }
  return state
}

export function serializeReplay(replay: Replay): string {
  return JSON.stringify(replay)
}

export function deserializeReplay(json: string): Replay {
  const r = JSON.parse(json) as Replay
  if (!r || r.version !== 1 || typeof r.seed !== 'number' || typeof r.dtMs !== 'number' || !Array.isArray(r.events)) {
    throw new Error('Invalid replay JSON')
  }
  return r
}
