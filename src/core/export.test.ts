import { describe, it, expect } from 'vitest'
import { createGame, step } from './runner.ts'
import { summarizeRun } from './scoring.ts'
import { exportRun, importRun, exportHistory, importHistory } from './export.ts'

describe('export/import', () => {
  it('round-trips a run state', () => {
    let s = createGame({ seed: 1234 })
    for (let i = 0; i < 10; i++) s = step(s, { jump: i === 3 }, 100)
    const json = exportRun(s)
    const back = importRun(json)
    expect(back.seed).toBe(s.seed)
    expect(back.distance).toBe(s.distance)
    expect(back.score).toBe(s.score)
  })
  it('rejects invalid run export', () => {
    expect(() => importRun('{"version":2}')).toThrow()
    expect(() => importRun('not json')).toThrow()
  })
  it('round-trips history and filters bad entries', () => {
    const s = createGame({ seed: 7 })
    const rec = summarizeRun(s)
    const json = exportHistory([rec])
    const back = importHistory(json)
    expect(back).toHaveLength(1)
    expect(back[0].score).toBe(rec.score)
    const mixed = JSON.parse(json)
    mixed.runs.push({ bogus: true })
    expect(importHistory(JSON.stringify(mixed))).toHaveLength(1)
  })
  it('rejects invalid history export', () => {
    expect(() => importHistory('{"type":"run"}')).toThrow()
  })
})
