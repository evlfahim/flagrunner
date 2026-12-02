import { describe, it, expect } from 'vitest'
import { loadHistory, recordRun, historySummary, HISTORY_KEY } from './storage.ts'
import type { RunRecord } from '../core/scoring.ts'

function fakeStorage(): Storage {
  const m = new Map<string, string>()
  return {
    get length() { return m.size },
    clear: () => m.clear(),
    getItem: (k) => (m.has(k) ? m.get(k)! : null),
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => { m.delete(k) },
    setItem: (k, v) => { m.set(k, String(v)) },
  } as Storage
}

const rec = (score: number): RunRecord => ({ seed: 1, score, distance: 10, risk: 0, riskBand: 'low', flagsOn: 0, timeMs: 0, status: 'crashed' })

describe('history storage', () => {
  it('round-trips via storage', () => {
    const s = fakeStorage()
    recordRun(rec(5), s)
    recordRun(rec(9), s)
    const h = loadHistory(s)
    expect(h.length).toBe(2)
    expect(h[0].score).toBe(9)
    expect(s.getItem(HISTORY_KEY)).toBeTruthy()
  })
  it('returns [] on corrupt JSON', () => {
    const s = fakeStorage()
    s.setItem(HISTORY_KEY, 'not json')
    expect(loadHistory(s)).toEqual([])
  })
  it('historySummary aggregates', () => {
    const s = fakeStorage()
    recordRun(rec(5), s); recordRun(rec(15), s)
    const sum = historySummary(loadHistory(s))
    expect(sum.count).toBe(2)
    expect(sum.best!.score).toBe(15)
    expect(sum.avgScore).toBe(10)
  })
})
