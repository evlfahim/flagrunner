// Run history: pure logic, storage injected by caller. No DOM.
import type { RunRecord } from './scoring.ts'

export const MAX_HISTORY = 20

export function addRun(history: RunRecord[], record: RunRecord, max = MAX_HISTORY): RunRecord[] {
  return [record, ...history].slice(0, max)
}

export function bestRun(history: RunRecord[]): RunRecord | null {
  if (history.length === 0) return null
  return history.reduce((best, r) => (r.score > best.score ? r : best), history[0])
}

export function totalDistance(history: RunRecord[]): number {
  return history.reduce((sum, r) => sum + r.distance, 0)
}

export function averageScore(history: RunRecord[]): number {
  if (history.length === 0) return 0
  return history.reduce((sum, r) => sum + r.score, 0) / history.length
}
