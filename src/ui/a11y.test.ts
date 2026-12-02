import { describe, it, expect } from 'vitest'
import { activeFlagNames, flagReadout, runSummary, statusLine, detectReducedMotion, toggleReducedMotion } from './a11y.ts'
import { createGame, toggleFlagInState, type RunnerState } from '../core/index.ts'

function stateWith(flags: { id: 'speed'|'lane'|'gravity'|'obstacles'; active: boolean }[]): RunnerState {
  let s = createGame({ seed: 1 })
  for (const f of flags) {
    const cur = s.flags.find((x) => x.id === f.id)!
    if (cur.active !== f.active) s = toggleFlagInState(s, f.id)
  }
  return s
}

describe('a11y helpers', () => {
  it('lists active flag names', () => {
    const s = stateWith([{ id: 'speed', active: true }, { id: 'lane', active: false }])
    expect(activeFlagNames(s.flags)).toEqual(['Speed Boost'])
  })
  it('flag readout mentions on/off and risk', () => {
    const s = stateWith([{ id: 'speed', active: true }])
    const r = flagReadout(s)
    expect(r).toContain('Flags on: Speed Boost')
    expect(r).toContain('Flags off:')
    expect(r).toMatch(/Risk (low|moderate|high)/)
  })
  it('run summary and status line', () => {
    const s = createGame({ seed: 1 })
    expect(runSummary(s)).toContain('running')
    expect(statusLine(s)).toContain('Running')
    const crashed = { ...s, status: 'crashed' as const }
    expect(statusLine(crashed)).toContain('Crashed')
  })
  it('reduced motion detection', () => {
    expect(detectReducedMotion({ matches: true })).toBe(true)
    expect(detectReducedMotion({ matches: false })).toBe(false)
    expect(detectReducedMotion(null)).toBe(false)
    expect(toggleReducedMotion(false)).toBe(true)
  })
})
