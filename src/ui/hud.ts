// Pure HUD helpers (no DOM). Consumed by the UI and unit-tested.
import { FLAG_DEFS, type FlagState } from '../core/flags.ts'

export function cooldownRemainingMs(flag: FlagState, nowMs: number): number {
  return Math.max(0, flag.cooldownUntilMs - nowMs)
}

export function cooldownFraction(flag: FlagState, nowMs: number): number {
  const def = FLAG_DEFS[flag.id]
  if (def.cooldownMs <= 0) return 0
  return cooldownRemainingMs(flag, nowMs) / def.cooldownMs
}

export function flagHudLabel(flag: FlagState, nowMs: number): string {
  const def = FLAG_DEFS[flag.id]
  const cd = cooldownRemainingMs(flag, nowMs)
  const state = flag.active ? 'on' : 'off'
  return cd > 0 ? `${def.label} (${state}, cooldown ${(cd / 1000).toFixed(1)}s)` : `${def.label} (${state})`
}

export function riskLabel(risk: number): string {
  if (risk < 20) return 'low'
  if (risk < 50) return 'moderate'
  return 'high'
}

export function activeFlagCount(flags: FlagState[]): number {
  return flags.filter((f) => f.active).length
}
