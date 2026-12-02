import './style.css'
import { createGame, step, toggleFlagInState, randomSeed, FLAG_IDS, FLAG_DEFS, type RunnerState, type Input, type FlagId } from './core'
import { drawGame } from './ui/canvas'

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <div class="fr-shell">
    <header class="fr-header">
      <h1>FlagRunner</h1>
      <p class="fr-sub">Every flag is a mechanic. Toggle to reshape the track.</p>
    </header>
    <div class="fr-stage">
      <canvas id="fr-canvas" width="960" height="480" aria-label="FlagRunner game canvas"></canvas>
    </div>
    <div class="fr-flags" id="fr-flags" role="group" aria-label="Feature flags"></div>
    <div class="fr-status" id="fr-status" role="status" aria-live="polite"></div>
    <div class="fr-controls">
      <button id="fr-jump" type="button">Jump</button>
      <button id="fr-left" type="button">← Lane</button>
      <button id="fr-right" type="button">Lane →</button>
      <button id="fr-restart" type="button">Restart</button>
    </div>
    <p class="fr-hint">Keys: Space/↑ jump · ←/→ lanes · 1–4 toggle flags · R restart</p>
  </div>
`

const canvas = document.getElementById('fr-canvas') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!
const flagsEl = document.getElementById('fr-flags')!
const statusEl = document.getElementById('fr-status')!

let state: RunnerState = createGame({ seed: randomSeed() })
let lastTime = 0

function restart() {
  state = createGame({ seed: randomSeed() })
}

function renderFlags() {
  flagsEl.innerHTML = ''
  FLAG_IDS.forEach((id, i) => {
    const f = state.flags.find((x) => x.id === id)!
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'fr-flag' + (f.active ? ' active' : '')
    btn.setAttribute('aria-pressed', String(f.active))
    btn.title = `${FLAG_DEFS[id].description} (key ${i + 1})`
    const cd = Math.max(0, f.cooldownUntilMs - state.timeMs)
    btn.textContent = `${i + 1}. ${FLAG_DEFS[id].label}${cd > 0 ? ` · ${(cd / 1000).toFixed(1)}s` : ''}`
    btn.addEventListener('click', () => toggle(id))
    flagsEl.appendChild(btn)
  })
}

function toggle(id: FlagId) {
  state = toggleFlagInState(state, id)
}

function loop(t: number) {
  if (!lastTime) lastTime = t
  const dt = Math.min(50, t - lastTime)
  lastTime = t
  if (state.status === 'running') {
    state = step(state, {}, dt)
  }
  drawGame(ctx, state)
  renderFlags()
  statusEl.textContent = state.status === 'crashed'
    ? `Crashed at ${state.distance.toFixed(1)}m — score ${state.score}`
    : `Running · ${state.distance.toFixed(1)}m · score ${state.score} · risk ${state.risk.toFixed(0)}`
  requestAnimationFrame(loop)
}

function doInput(input: Input) {
  if (state.status !== 'running') return
  state = step(state, input, 16)
}

document.addEventListener('keydown', (e) => {
  if (e.repeat) return
  const k = e.key
  if (k === ' ' || k === 'ArrowUp') { e.preventDefault(); doInput({ jump: true }) }
  else if (k === 'ArrowLeft') { e.preventDefault(); doInput({ laneDelta: -1 }) }
  else if (k === 'ArrowRight') { e.preventDefault(); doInput({ laneDelta: 1 }) }
  else if (k >= '1' && k <= '4') toggle(FLAG_IDS[Number(k) - 1])
  else if (k === 'r' || k === 'R') restart()
})

document.getElementById('fr-jump')!.addEventListener('click', () => doInput({ jump: true }))
document.getElementById('fr-left')!.addEventListener('click', () => doInput({ laneDelta: -1 }))
document.getElementById('fr-right')!.addEventListener('click', () => doInput({ laneDelta: 1 }))
document.getElementById('fr-restart')!.addEventListener('click', restart)

requestAnimationFrame(loop)
