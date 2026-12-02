import { describe, it, expect } from 'vitest'
import { computeRisk, computeScore, riskBand, summarizeRun } from './scoring.ts'
import { addRun, bestRun, averageScore, totalDistance, MAX_HISTORY } from './history.ts'
import { createGame, step } from './runner.ts'
import type { RunRecord } from './scoring.ts'

describe('score/risk model', () => {
  it('risk grows with active flags and density', () => {
    expect(computeRisk(0, 1)).toBe(0)
    expect(computeRisk(2, 1)).toBe(24)
    expect(computeRisk(1, 1.6)).toBeCloseTo(12 + 0.6 * 40)
  })
  it('score grows with distance and active flags', () => {
    expect(computeScore(100, 0, 0)).toBe(100)
    expect(computeScore(100, 2, 0)).toBeGreaterThan(computeScore(100, 0, 0))
  })
  it('risk bands', () => {
    expect(riskBand(0)).toBe('low')
    expect(riskBand(30)).toBe('moderate')
    expect(riskBand(60)).toBe('high')
  })
  it('summarizeRun produces a record', () => {
    let s = createGame({ seed: 1 })
    s = step(s, {}, 100)
    const r = summarizeRun(s)
    expect(r.seed).toBe(1)
    expect(r.status).toBe('running')
    expect(r.riskBand).toBe(riskBand(r.risk))
  })
})

describe('run history', () => {
  const rec = (score: number, distance = 10): RunRecord => ({ seed: 1, score, distance, risk: 0, riskBand: 'low', flagsOn: 0, timeMs: 0, status: 'crashed' })
  it('addRun prepends and caps', () => {
    let h: RunRecord[] = []
    for (let i = 0; i < MAX_HISTORY + 5; i++) h = addRun(h, rec(i))
    expect(h.length).toBe(MAX_HISTORY)
    expect(h[0].score).toBe(MAX_HISTORY + 4)
  })
  it('best/average/total', () => {
    const h = [rec(10, 5), rec(30, 7), rec(20, 3)]
    expect(bestRun(h)!.score).toBe(30)
    expect(averageScore(h)).toBeCloseTo(20)
    expect(totalDistance(h)).toBe(15)
    expect(bestRun([])).toBeNull()
  })
})
