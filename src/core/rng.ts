// Deterministic seeded RNG (mulberry32). Pure, no DOM.
export type Rng = () => number

export function nextRandom(state: number): { value: number; state: number } {
  const a = (state + 0x6d2b79f5) >>> 0
  let t = a
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296
  return { value, state: a }
}

export function createRng(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    const r = nextRandom(state)
    state = r.state
    return r.value
  }
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 0xffffffff) >>> 0
}
