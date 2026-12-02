export * from './rng.ts'
export * from './flags.ts'
export * from './runner.ts'
import type { RunnerState } from './runner.ts'

export function serializeRun(state: RunnerState): string {
  return JSON.stringify(state)
}

export function deserializeRun(json: string): RunnerState {
  const s = JSON.parse(json) as RunnerState
  if (typeof s.seed !== 'number' || typeof s.timeMs !== 'number') throw new Error('Invalid run JSON')
  return s
}
export * from './replay.ts'
export * from './scoring.ts'
export * from './history.ts'
export * from './export.ts'
