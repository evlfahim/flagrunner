// localStorage persistence for run history. UI-side; core stays pure.
import type { RunRecord } from '../core/scoring.ts'
import { addRun, bestRun, averageScore, totalDistance, MAX_HISTORY } from '../core/history.ts'

export const HISTORY_KEY = 'flagrunner.history.v1'

export function loadHistory(storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null): RunRecord[] {
  if (!storage) return []
  try {
    const raw = storage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((r) => r && typeof r.score === 'number' && typeof r.distance === 'number').slice(0, MAX_HISTORY)
  } catch { return [] }
}

export function saveHistory(history: RunRecord[], storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null): void {
  if (!storage) return
  try { storage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY))) } catch { /* quota */ }
}

export function recordRun(record: RunRecord, storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null): RunRecord[] {
  const next = addRun(loadHistory(storage), record)
  saveHistory(next, storage)
  return next
}

export function historySummary(history: RunRecord[]): { count: number; best: RunRecord | null; avgScore: number; totalDist: number } {
  return { count: history.length, best: bestRun(history), avgScore: averageScore(history), totalDist: totalDistance(history) }
}
