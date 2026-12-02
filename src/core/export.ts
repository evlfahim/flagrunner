// Export/import of run JSON. Pure, no DOM.
import type { RunnerState } from './runner.ts'
import type { RunRecord } from './scoring.ts'

export const EXPORT_VERSION = 1

export type RunExport = { version: 1; type: 'run'; state: RunnerState }
export type HistoryExport = { version: 1; type: 'history'; runs: RunRecord[] }

export function exportRun(state: RunnerState): string {
  const payload: RunExport = { version: EXPORT_VERSION, type: 'run', state }
  return JSON.stringify(payload, null, 2)
}

export function importRun(json: string): RunnerState {
  const p = JSON.parse(json) as RunExport
  if (!p || p.version !== 1 || p.type !== 'run' || !p.state) throw new Error('Invalid run export JSON')
  const st = p.state
  if (typeof st.seed !== 'number' || typeof st.timeMs !== 'number' || typeof st.distance !== 'number') throw new Error('Invalid run export JSON')
  return st
}

export function exportHistory(history: RunRecord[]): string {
  const payload: HistoryExport = { version: EXPORT_VERSION, type: 'history', runs: history }
  return JSON.stringify(payload, null, 2)
}

export function importHistory(json: string): RunRecord[] {
  const p = JSON.parse(json) as HistoryExport
  if (!p || p.version !== 1 || p.type !== 'history' || !Array.isArray(p.runs)) throw new Error('Invalid history export JSON')
  return p.runs.filter((r) => r && typeof r.score === 'number' && typeof r.distance === 'number' && typeof r.seed === 'number')
}
