// Plugin entry point: wraps the pure core for external consumers.
// No DOM imports — safe to import in any environment.
import { createGame, step, toggleFlagInState, type RunnerState, type GameConfig, type Input } from './core/runner.ts'
import { toggleFlag, FLAG_DEFS, FLAG_IDS, type FlagId, type FlagState } from './core/flags.ts'
import { serializeRun, deserializeRun } from './core/index.ts'
import { createReplay, replay, recordInput, recordToggle, serializeReplay, deserializeReplay, type Replay } from './core/replay.ts'
import { summarizeRun, type RunRecord } from './core/scoring.ts'
import { exportRun, importRun, exportHistory, importHistory } from './core/export.ts'
import { addRun, bestRun, averageScore, totalDistance, MAX_HISTORY } from './core/history.ts'

export type Plugin = {
  createGame: (config: GameConfig) => RunnerState
  step: (state: RunnerState, input: Input, dtMs: number) => RunnerState
  toggleFlag: (state: RunnerState, id: FlagId) => RunnerState
  serialize: (state: RunnerState) => string
  deserialize: (json: string) => RunnerState
  summarize: (state: RunnerState) => RunRecord
  exportRun: (state: RunnerState) => string
  importRun: (json: string) => RunnerState
  exportHistory: (runs: RunRecord[]) => string
  importHistory: (json: string) => RunRecord[]
  createReplay: (config: GameConfig, dtMs?: number, ticks?: number) => Replay
  replay: (replay: Replay) => RunnerState
  recordInput: typeof recordInput
  recordToggle: typeof recordToggle
  serializeReplay: typeof serializeReplay
  deserializeReplay: typeof deserializeReplay
  history: {
    addRun: typeof addRun
    bestRun: typeof bestRun
    averageScore: typeof averageScore
    totalDistance: typeof totalDistance
    MAX_HISTORY: typeof MAX_HISTORY
  }
  flags: {
    FLAG_DEFS: typeof FLAG_DEFS
    FLAG_IDS: typeof FLAG_IDS
    toggleFlag: typeof toggleFlag
  }
}

export function createPlugin(): Plugin {
  return {
    createGame,
    step,
    toggleFlag: (state, id) => toggleFlagInState(state, id),
    serialize: serializeRun,
    deserialize: deserializeRun,
    summarize: summarizeRun,
    exportRun,
    importRun,
    exportHistory,
    importHistory,
    createReplay,
    replay,
    recordInput,
    recordToggle,
    serializeReplay,
    deserializeReplay,
    history: { addRun, bestRun, averageScore, totalDistance, MAX_HISTORY },
    flags: { FLAG_DEFS, FLAG_IDS, toggleFlag },
  }
}

export type { RunnerState, GameConfig, Input, FlagId, FlagState, RunRecord, Replay }
