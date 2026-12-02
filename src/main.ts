import './style.css'
import { createGame, step, toggleFlagInState, randomSeed, FLAG_IDS, FLAG_DEFS, summarizeRun, type RunnerState, type Input, type FlagId } from './core'
import { recordRun, loadHistory, historySummary } from './ui/storage'
import { exportRun, exportHistory, importHistory } from './core'
import { saveHistory } from './ui/storage'
import { drawGame } from './ui/canvas'
import { cooldownFraction, flagHudLabel, riskLabel, activeFlagCount } from './ui/hud'

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <div class="fr-shell">
    <header class="fr-header">
      <h1>FlagRunner</h1>
      <p class="fr-sub">Every flag is a mechanic. Toggle to reshape the track.</p>
    </header>
    <div class="fr-stage">
      <canvas id="fr-canvas" width="960" height="480" aria-label="FlagRunner game canvas. Swipe up to jump, left or right to change lanes."></canvas>
    </div>
    <div class="fr-hud" id="fr-hud" aria-hidden="true"></div>
    <div class="fr-flags" id="fr-flags" role="group" aria-label="Feature flags"></div>
    <div class="fr-status" id="fr-status" role="status" aria-live="polite"></div>
    <div class="fr-controls">
      <button id="fr-jump" type="button">Jump</button>
      <button id="fr-left" type="button">← Lane</button>
      <button id="fr-right" type="button">Lane →</button>
      <button id="fr-restart" type="button">Restart</button>
    </div>
    <p class="fr-hint">Keys: Space/↑ jump · ←/→ lanes · 1–4 toggle flags · R restart · Touch: swipe canvas</p>
    <section class="fr-history" id="fr-history" aria-label="Run history"></section>
    <div class="fr-export" role="group" aria-label="Export and import">
      <button id="fr-export-run" type="button">Export run JSON</button>
      <button id="fr-export-history" type="button">Export history JSON</button>
      <button id="fr-import-history" type="button">Import history JSON</button>
      <input id="fr-import-file" type="file" accept="application/json,.json" hidden aria-label="Import history JSON file" />
    </div>
  </div>
`

const canvas = document.getElementById('fr-canvas') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!
const flagsEl = document.getElementById('fr-flags')!
const statusEl = document.getElementById('fr-status')!
const hudEl = document.getElementById('fr-hud')!

let state: RunnerState = createGame({ seed: randomSeed() })
let lastTime = 0
let recorded = false

function restart() {
  state = createGame({ seed: randomSeed() })
  recorded = false
}

function recordCurrentRun() {
  if (recorded || state.status !== 'crashed') return
  recorded = true
  recordRun(summarizeRun(state))
}

function download(filename: string, text: string) {
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove()
  URL.revokeObjectURL(url)
}

function renderHistory() {
  const el = document.getElementById('fr-history')!
  const h = loadHistory()
  const sum = historySummary(h)
  const best = sum.best
  el.innerHTML = `
    <h2 class="fr-history-title">Run history</h2>
    <p class="fr-history-summary">${sum.count} runs · best ${best ? best.score : '—'} · avg ${sum.avgScore.toFixed(1)} · total ${sum.totalDist.toFixed(0)}m</p>
    <ol class="fr-history-list">${h.slice(0, 5).map((r) => `<li><span>#${r.seed.toString(16).slice(0,6)}</span><span>${r.score} pts</span><span>${r.distance.toFixed(1)}m</span><span>${r.riskBand}</span></li>`).join('')}</ol>
  `
}

function renderFlags() {
  flagsEl.innerHTML = ''
  FLAG_IDS.forEach((id, i) => {
    const f = state.flags.find((x) => x.id === id)!
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'fr-flag' + (f.active ? ' active' : '')
    btn.setAttribute('aria-pressed', String(f.active))
    btn.setAttribute('aria-label', `${FLAG_DEFS[id].label}, key ${i + 1}, ${flagHudLabel(f, state.timeMs)}`)
    btn.title = `${FLAG_DEFS[id].description} (key ${i + 1})`
    const frac = cooldownFraction(f, state.timeMs)
    const cd = Math.max(0, f.cooldownUntilMs - state.timeMs)
    btn.innerHTML = `
      <span class="fr-flag-name">${i + 1}. ${FLAG_DEFS[id].label}</span>
      <span class="fr-flag-state">${f.active ? 'ON' : 'off'}${cd > 0 ? ` · ${(cd / 1000).toFixed(1)}s` : ''}</span>
      <span class="fr-flag-bar"><span class="fr-flag-bar-fill" style="width:${((1 - frac) * 100).toFixed(1)}%"></span></span>
    `
    btn.addEventListener('click', () => toggle(id))
    flagsEl.appendChild(btn)
  })
}

function renderHud() {
  const active = activeFlagCount(state.flags)
  const risk = state.risk
  hudEl.innerHTML = `
    <div class="fr-hud-item"><span class="fr-hud-k">Score</span><span class="fr-hud-v">${state.score}</span></div>
    <div class="fr-hud-item"><span class="fr-hud-k">Distance</span><span class="fr-hud-v">${state.distance.toFixed(1)}m</span></div>
    <div class="fr-hud-item"><span class="fr-hud-k">Risk</span><span class="fr-hud-v fr-risk-${riskLabel(risk)}">${risk.toFixed(0)} · ${riskLabel(risk)}</span></div>
    <div class="fr-hud-item"><span class="fr-hud-k">Flags on</span><span class="fr-hud-v">${active}/${FLAG_IDS.length}</span></div>
  `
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
  recordCurrentRun()
  drawGame(ctx, state)
  renderFlags()
  renderHud()
  renderHistory()
  statusEl.textContent = state.status === 'crashed'
    ? `Crashed at ${state.distance.toFixed(1)}m — score ${state.score}`
    : `Running · ${state.distance.toFixed(1)}m · score ${state.score} · risk ${state.risk.toFixed(0)} (${riskLabel(state.risk)})`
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

// Touch controls: swipe on canvas
let touchStart: { x: number; y: number } | null = null
canvas.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0]
  touchStart = { x: t.clientX, y: t.clientY }
}, { passive: true })
canvas.addEventListener('touchend', (e) => {
  if (!touchStart) return
  const t = e.changedTouches[0]
  const dx = t.clientX - touchStart.x
  const dy = t.clientY - touchStart.y
  touchStart = null
  const absX = Math.abs(dx), absY = Math.abs(dy)
  if (Math.max(absX, absY) < 24) { doInput({ jump: true }); return } // tap = jump
  if (absY > absX) {
    if (dy < 0) doInput({ jump: true })
  } else {
    doInput({ laneDelta: dx > 0 ? 1 : -1 })
  }
}, { passive: true })

document.getElementById('fr-jump')!.addEventListener('click', () => doInput({ jump: true }))
document.getElementById('fr-left')!.addEventListener('click', () => doInput({ laneDelta: -1 }))
document.getElementById('fr-right')!.addEventListener('click', () => doInput({ laneDelta: 1 }))
document.getElementById('fr-restart')!.addEventListener('click', restart)

document.getElementById('fr-export-run')!.addEventListener('click', () => {
  download(`flagrunner-run-${state.seed.toString(16)}.json`, exportRun(state))
})
document.getElementById('fr-export-history')!.addEventListener('click', () => {
  download('flagrunner-history.json', exportHistory(loadHistory()))
})
const importFile = document.getElementById('fr-import-file') as HTMLInputElement
document.getElementById('fr-import-history')!.addEventListener('click', () => importFile.click())
importFile.addEventListener('change', async () => {
  const file = importFile.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const runs = importHistory(text)
    saveHistory(runs)
    renderHistory()
    statusEl.textContent = `Imported ${runs.length} runs from ${file.name}`
  } catch {
    statusEl.textContent = 'Import failed: invalid history JSON'
  }
  importFile.value = ''
})

requestAnimationFrame(loop)
