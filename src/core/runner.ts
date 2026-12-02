// Runner state and pure step logic. No DOM.
import { createRng, type Rng } from './rng.ts'
import { initialFlagStates, toggleFlag, activeEffects, type FlagId, type FlagState } from './flags.ts'
import { computeRisk, computeScore } from './scoring.ts'

export type Obstacle = { id: number; x: number; lane: number; kind: 'block' | 'spike' }

export type RunnerState = {
  seed: number
  timeMs: number
  distance: number // meters
  speed: number // m/s base
  lane: number // current lane index (0..2)
  targetLane: number
  playerY: number // 0 = ground, >0 = airborne (meters)
  vy: number
  grounded: boolean
  flags: FlagState[]
  obstacles: Obstacle[]
  nextObstacleId: number
  nextObstacleAt: number // distance at which next obstacle spawns
  score: number
  risk: number
  rngState: number // serializable RNG state
  status: 'running' | 'crashed'
  events: string[] // recent event log (bounded)
}

export type GameConfig = {
  seed: number
  baseSpeed?: number
  gravity?: number
  jumpVelocity?: number
  lanes?: number
}

export const LANES = 3

export function createGame(config: GameConfig): RunnerState {
  const seed = config.seed >>> 0
  return {
    seed,
    timeMs: 0,
    distance: 0,
    speed: config.baseSpeed ?? 6,
    lane: 1,
    targetLane: 1,
    playerY: 0,
    vy: 0,
    grounded: true,
    flags: initialFlagStates(),
    obstacles: [],
    nextObstacleId: 1,
    nextObstacleAt: 30,
    score: 0,
    risk: 0,
    rngState: seed,
    status: 'running',
    events: [],
  }
}

export function toggleFlagInState(state: RunnerState, id: FlagId): RunnerState {
  if (state.status !== 'running') return state
  const flags = toggleFlag(state.flags, id, state.timeMs)
  const changed = flags.find((f) => f.id === id)!
  const events = [...state.events, `flag:${id}:${changed.active ? 'on' : 'off'}`].slice(-20)
  return { ...state, flags, events }
}

export type Input = { jump?: boolean; laneDelta?: number }

function rngFromState(state: RunnerState): Rng {
  // Recreate a deterministic rng from stored state by replaying; simpler: store seed and derive per-step.
  // We keep a simple approach: derive a fresh rng per call from (seed, timeMs) — deterministic.
  return createRng((state.seed ^ Math.floor(state.timeMs)) >>> 0)
}

export function step(state: RunnerState, input: Input, dtMs: number): RunnerState {
  if (state.status !== 'running') return state
  const dt = dtMs / 1000
  const eff = activeEffects(state.flags)
  const speed = state.speed * eff.speedMul
  const gravity = (1.6) * eff.gravityMul // m/s^2-ish scaled
  let { distance, timeMs, playerY, vy, grounded, lane, targetLane } = state
  timeMs += dtMs
  distance += speed * dt

  // lane shift from flags (laneShift applied as target change, once per toggle — apply continuously as offset)
  const laneOffset = eff.laneShift
  const desired = Math.max(0, Math.min(LANES - 1, 1 + laneOffset))
  targetLane = desired
  if (input.laneDelta) {
    targetLane = Math.max(0, Math.min(LANES - 1, targetLane + input.laneDelta))
  }
  lane = targetLane

  // jump
  if (input.jump && grounded) {
    vy = 4.2
    grounded = false
  }
  if (!grounded) {
    vy -= gravity * dt * 2.2
    playerY += vy * dt
    if (playerY <= 0) { playerY = 0; vy = 0; grounded = true }
  }

  // spawn obstacles
  const rng = rngFromState({ ...state, timeMs })
  const obstacles = state.obstacles.map((o) => ({ ...o, x: o.x - speed * dt })).filter((o) => o.x > -2)
  let nextObstacleAt = state.nextObstacleAt
  let nextObstacleId = state.nextObstacleId
  if (distance >= nextObstacleAt) {
    const density = eff.obstacleDensityMul
    const kind = rng() < 0.5 ? 'block' : 'spike'
    const oLane = Math.floor(rng() * LANES)
    obstacles.push({ id: nextObstacleId++, x: 40, lane: oLane, kind })
    nextObstacleAt = distance + (18 + rng() * 22) / density
  }

  // collision
  let status: RunnerState['status'] = 'running'
  for (const o of obstacles) {
    if (o.x > -0.6 && o.x < 0.6 && o.lane === lane && playerY < 0.9) {
      status = 'crashed'
      break
    }
  }

  // scoring
  const activeCount = state.flags.filter((f) => f.active).length
  const risk = computeRisk(activeCount, eff.obstacleDensityMul)
  const score = computeScore(distance, activeCount, risk)

  return {
    ...state,
    timeMs,
    distance,
    playerY,
    vy,
    grounded,
    lane,
    targetLane,
    obstacles,
    nextObstacleAt,
    nextObstacleId,
    score,
    risk,
    status,
    events: status === 'crashed' ? [...state.events, 'crash'].slice(-20) : state.events,
  }
}
