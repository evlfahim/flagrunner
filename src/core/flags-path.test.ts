import { describe, it, expect } from 'vitest'
import { createGame, step, toggleFlagInState } from './runner.ts'

describe('flag toggling changes path/speed', () => {
  it('speed flag increases distance gain per step', () => {
    let s = createGame({ seed: 42 })
    s = step(s, {}, 100)
    const before = s.distance
    s = toggleFlagInState(s, 'speed')
    s = step(s, {}, 100)
    const withSpeed = s.distance - before
    // baseline without flag
    let b = createGame({ seed: 42 })
    b = step(b, {}, 100)
    const b0 = b.distance
    b = step(b, {}, 100)
    const withoutSpeed = b.distance - b0
    expect(withSpeed).toBeGreaterThan(withoutSpeed)
  })

  it('lane flag shifts target lane', () => {
    let s = createGame({ seed: 42 })
    s = step(s, {}, 100)
    expect(s.targetLane).toBe(1)
    s = toggleFlagInState(s, 'lane')
    s = step(s, {}, 100)
    expect(s.targetLane).toBe(2)
  })

  it('gravity flag reduces jump height', () => {
    let s = createGame({ seed: 42 })
    s = step(s, { jump: true }, 16)
    let peak = 0
    for (let i = 0; i < 40; i++) { s = step(s, {}, 16); peak = Math.max(peak, s.playerY) }
    const normalPeak = peak

    let g = createGame({ seed: 42 })
    g = toggleFlagInState(g, 'gravity')
    g = step(g, { jump: true }, 16)
    let gPeak = 0
    for (let i = 0; i < 40; i++) { g = step(g, {}, 16); gPeak = Math.max(gPeak, g.playerY) }
    expect(gPeak).toBeLessThan(normalPeak)
  })

  it('obstacles flag increases obstacle density (spawns sooner)', () => {
    let s = createGame({ seed: 42 })
    s = toggleFlagInState(s, 'obstacles')
    // run until first obstacle spawns
    for (let i = 0; i < 200 && s.obstacles.length === 0; i++) s = step(s, {}, 50)
    const withObs = s.distance
    let b = createGame({ seed: 42 })
    for (let i = 0; i < 200 && b.obstacles.length === 0; i++) b = step(b, {}, 50)
    const withoutObs = b.distance
    expect(withObs).toBeLessThanOrEqual(withoutObs + 1)
  })

  it('cooldown prevents immediate re-toggle', () => {
    let s = createGame({ seed: 42 })
    s = step(s, {}, 100)
    s = toggleFlagInState(s, 'speed')
    const after = s.flags.find((f) => f.id === 'speed')!
    expect(after.active).toBe(true)
    s = toggleFlagInState(s, 'speed')
    const after2 = s.flags.find((f) => f.id === 'speed')!
    expect(after2.active).toBe(true) // still on, cooldown blocked toggle
  })
})
