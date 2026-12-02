// Feature flag definitions and state machine. Pure, no DOM.

export type FlagId = 'speed' | 'gravity' | 'lane' | 'obstacles'

export type FlagEffect = {
  speedMul?: number
  gravityMul?: number
  laneShift?: number // lanes shifted (-1, 0, 1)
  obstacleDensityMul?: number
}

export type FlagDef = {
  id: FlagId
  label: string
  description: string
  cooldownMs: number
  effect: FlagEffect
}

export const FLAG_DEFS: Record<FlagId, FlagDef> = {
  speed: {
    id: 'speed',
    label: 'Speed Boost',
    description: 'Increases run speed',
    cooldownMs: 1500,
    effect: { speedMul: 1.35 },
  },
  gravity: {
    id: 'gravity',
    label: 'Gravity Well',
    description: 'Increases gravity (lower jumps)',
    cooldownMs: 2000,
    effect: { gravityMul: 1.6 },
  },
  lane: {
    id: 'lane',
    label: 'Lane Shift',
    description: 'Shifts the track lane',
    cooldownMs: 2500,
    effect: { laneShift: 1 },
  },
  obstacles: {
    id: 'obstacles',
    label: 'Obstacle Surge',
    description: 'More obstacles, more risk, more score',
    cooldownMs: 3000,
    effect: { obstacleDensityMul: 1.6 },
  },
}

export const FLAG_IDS = Object.keys(FLAG_DEFS) as FlagId[]

export type FlagState = {
  id: FlagId
  active: boolean
  toggledAtMs: number // run time when toggled on
  cooldownUntilMs: number
}

export function initialFlagStates(): FlagState[] {
  return FLAG_IDS.map((id) => ({ id, active: false, toggledAtMs: -1, cooldownUntilMs: 0 }))
}

export function isOnCooldown(flag: FlagState, nowMs: number): boolean {
  return nowMs < flag.cooldownUntilMs
}

export function toggleFlag(flags: FlagState[], id: FlagId, nowMs: number): FlagState[] {
  return flags.map((f) => {
    if (f.id !== id) return f
    if (isOnCooldown(f, nowMs)) return f
    const active = !f.active
    return {
      ...f,
      active,
      toggledAtMs: active ? nowMs : -1,
      cooldownUntilMs: nowMs + FLAG_DEFS[id].cooldownMs,
    }
  })
}

export function activeEffects(flags: FlagState[]): Required<FlagEffect> {
  const out = { speedMul: 1, gravityMul: 1, laneShift: 0, obstacleDensityMul: 1 }
  for (const f of flags) {
    if (!f.active) continue
    const e = FLAG_DEFS[f.id].effect
    if (e.speedMul) out.speedMul *= e.speedMul
    if (e.gravityMul) out.gravityMul *= e.gravityMul
    if (e.laneShift) out.laneShift += e.laneShift
    if (e.obstacleDensityMul) out.obstacleDensityMul *= e.obstacleDensityMul
  }
  return out
}
