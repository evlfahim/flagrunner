import { describe, it, expect } from 'vitest'
import { createPlugin } from './plugin.ts'

describe('plugin entry point', () => {
  it('exposes a working plugin API', () => {
    const p = createPlugin()
    let s = p.createGame({ seed: 7 })
    s = p.step(s, { jump: true }, 100)
    s = p.toggleFlag(s, 'speed')
    s = p.step(s, {}, 100)
    expect(s.distance).toBeGreaterThan(0)
    const json = p.serialize(s)
    const back = p.deserialize(json)
    expect(back.seed).toBe(7)
    const rec = p.summarize(s)
    expect(rec.seed).toBe(7)
    expect(typeof rec.score).toBe('number')
  })

  it('supports replay round-trip through the plugin', () => {
    const p = createPlugin()
    let r = p.createReplay({ seed: 99 }, 100, 5)
    r = p.recordToggle(r, 0, 'lane')
    r = p.recordInput(r, 1, { jump: true })
    const state = p.replay(r)
    expect(state.seed).toBe(99)
    const json = p.serializeReplay(r)
    expect(p.deserializeReplay(json).seed).toBe(99)
  })

  it('supports run/history export through the plugin', () => {
    const p = createPlugin()
    const s = p.createGame({ seed: 1 })
    const runJson = p.exportRun(s)
    expect(p.importRun(runJson).seed).toBe(1)
    const rec = p.summarize(s)
    const hist = p.history.addRun([], rec)
    const histJson = p.exportHistory(hist)
    expect(p.importHistory(histJson)).toHaveLength(1)
    expect(p.history.bestRun(hist)?.seed).toBe(1)
  })
})
