export * from './rng'
export * from './flags'
export * from './runner'
import type { RunnerState } from './runner'

export function serializeRun(state: RunnerState): string {
  return JSON.stringify(state)
}

export function deserializeRun(json: string): RunnerState {
  const s = JSON.parse(json) as RunnerState
  if (typeof s.seed !== 'number' || typeof s.timeMs !== 'number') throw new Error('Invalid run JSON')
  return s
}
export * from './replay'
export * from './scoring'
export * from './history'
export * from './export'
