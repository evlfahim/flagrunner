// Score/risk model. Pure, no DOM.
import type { RunnerState } from './runner.ts'

export type RiskBand = 'low' | 'moderate' | 'high'

export function riskBand(risk: number): RiskBand {
  if (risk < 20) return 'low'
  if (risk < 50) return 'moderate'
  return 'high'
}

export function computeRisk(activeCount: number, obstacleDensityMul: number): number {
  return activeCount * 12 + (obstacleDensityMul - 1) * 40
}

export function computeScore(distance: number, activeCount: number, risk: number): number {
  return Math.floor(distance * (1 + activeCount * 0.25) + risk * 0.5)
}

export function summarizeRun(state: RunnerState): RunRecord {
  return {
    seed: state.seed,
    score: state.score,
    distance: state.distance,
    risk: state.risk,
    riskBand: riskBand(state.risk),
    flagsOn: state.flags.filter((f) => f.active).length,
    timeMs: state.timeMs,
    status: state.status,
  }
}

export type RunRecord = {
  seed: number
  score: number
  distance: number
  risk: number
  riskBand: RiskBand
  flagsOn: number
  timeMs: number
  status: 'running' | 'crashed'
}
