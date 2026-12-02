import { describe, it, expect } from 'vitest'
import { createGame, step, toggleFlagInState } from './runner.ts'
import { createReplay, recordInput, recordToggle, replay, serializeReplay, deserializeReplay } from './replay.ts'

describe('deterministic seeded replay', () => {
  it('replay reproduces the same final state as live run', () => {
    const config = { seed: 123 }
    let live = createGame(config)
    let r = createReplay(config, 100, 30)
    for (let i = 0; i < 30; i++) {
      const t = i * 100
      if (i === 5) { r = recordToggle(r, t, 'speed'); live = toggleFlagInState(live, 'speed') }
      if (i === 10) { r = recordInput(r, t, { jump: true }) }
      if (i === 15) { r = recordInput(r, t, { laneDelta: 1 }) }
      const input = i === 10 ? { jump: true } : i === 15 ? { laneDelta: 1 } : {}
      live = step(live, input, 100)
    }
    const replayed = replay(r)
    expect(replayed.distance).toBeCloseTo(live.distance, 6)
    expect(replayed.score).toBe(live.score)
    expect(replayed.status).toBe(live.status)
  })

  it('replay is deterministic across calls', () => {
    const config = { seed: 7 }
    let r = createReplay(config, 100, 30)
    r = recordToggle(r, 0, 'obstacles')
    r = recordInput(r, 200, { jump: true })
    const a = replay(r)
    const b = replay(r)
    expect(a).toEqual(b)
  })

  it('serialize/deserialize round-trips replay', () => {
    const config = { seed: 99 }
    let r = createReplay(config, 50)
    r = recordToggle(r, 0, 'gravity')
    r = recordInput(r, 100, { laneDelta: -1 })
    const json = serializeReplay(r)
    const r2 = deserializeReplay(json)
    expect(r2).toEqual(r)
    expect(replay(r2)).toEqual(replay(r))
  })

  it('deserialize rejects invalid JSON', () => {
    expect(() => deserializeReplay('{}')).toThrow()
    expect(() => deserializeReplay('{"version":2}')).toThrow()
  })
})
