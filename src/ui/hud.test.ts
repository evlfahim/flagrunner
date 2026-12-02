import { describe, it, expect } from 'vitest'
import { cooldownRemainingMs, cooldownFraction, flagHudLabel, riskLabel, activeFlagCount } from './hud.ts'
import type { FlagState } from '../core/flags.ts'

const base: FlagState = { id: 'speed', active: true, toggledAtMs: 0, cooldownUntilMs: 1500 }

describe('HUD helpers', () => {
  it('cooldown remaining and fraction', () => {
    expect(cooldownRemainingMs(base, 500)).toBe(1000)
    expect(cooldownRemainingMs(base, 2000)).toBe(0)
    expect(cooldownFraction(base, 750)).toBeCloseTo(0.5)
  })
  it('flag label includes state and cooldown', () => {
    expect(flagHudLabel(base, 500)).toContain('on')
    expect(flagHudLabel(base, 500)).toContain('cooldown')
    expect(flagHudLabel(base, 2000)).not.toContain('cooldown')
  })
  it('risk label bands', () => {
    expect(riskLabel(5)).toBe('low')
    expect(riskLabel(30)).toBe('moderate')
    expect(riskLabel(80)).toBe('high')
  })
  it('counts active flags', () => {
    const flags: FlagState[] = [
      { id: 'speed', active: true, toggledAtMs: 0, cooldownUntilMs: 0 },
      { id: 'gravity', active: false, toggledAtMs: -1, cooldownUntilMs: 0 },
    ]
    expect(activeFlagCount(flags)).toBe(1)
  })
})
