// Accessibility helpers (pure, no DOM). Consumed by the UI and unit-tested.
import { FLAG_DEFS, type FlagState } from '../core/flags.ts'
import type { RunnerState } from '../core/runner.ts'
import { riskLabel } from './hud.ts'

export function activeFlagNames(flags: FlagState[]): string[] {
  return flags.filter((f) => f.active).map((f) => FLAG_DEFS[f.id].label)
}

export function flagReadout(state: RunnerState): string {
  const on = activeFlagNames(state.flags)
  const off = state.flags.filter((f) => !f.active).map((f) => FLAG_DEFS[f.id].label)
  const onPart = on.length ? `Flags on: ${on.join(', ')}` : 'No flags on'
  const offPart = off.length ? `Flags off: ${off.join(', ')}` : 'All flags on'
  return `${onPart}. ${offPart}. Risk ${riskLabel(state.risk)}.`
}

export function runSummary(state: RunnerState): string {
  return `${state.status} · ${state.distance.toFixed(1)}m · score ${state.score} · risk ${state.risk.toFixed(0)} (${riskLabel(state.risk)})`
}

export function statusLine(state: RunnerState): string {
  if (state.status === 'crashed') {
    return `Crashed at ${state.distance.toFixed(1)}m — score ${state.score}. Press R to restart.`
  }
  return `Running — ${runSummary(state)}`
}

export function detectReducedMotion(mq: { matches: boolean } | null | undefined): boolean {
  return mq?.matches === true
}

export function toggleReducedMotion(current: boolean): boolean {
  return !current
}
