// Canvas renderer. Consumes only src/core types; no core imports beyond types.
import type { RunnerState } from '../core/runner.ts'
import { LANES } from '../core/runner.ts'
import { FLAG_DEFS, type FlagId } from '../core/flags.ts'

export type RenderOptions = {
  width?: number
  height?: number
  reducedMotion?: boolean
}

export function drawGame(ctx: CanvasRenderingContext2D, state: RunnerState, opts: RenderOptions = {}): void {
  const w = opts.width ?? ctx.canvas.width
  const h = opts.height ?? ctx.canvas.height
  const reduced = opts.reducedMotion === true
  const groundY = h * 0.78
  const laneH = (groundY - h * 0.18) / LANES

  // sky
  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#1a1033')
  grad.addColorStop(1, '#2d1b4e')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // lane guides
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.lineWidth = 1
  for (let i = 0; i <= LANES; i++) {
    const y = h * 0.18 + laneH * i
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
  }

  // ground
  ctx.fillStyle = '#3b2a5e'
  ctx.fillRect(0, groundY, w, h - groundY)
  ctx.fillStyle = '#57407f'
  ctx.fillRect(0, groundY, w, 4)

  // obstacles
  for (const o of state.obstacles) {
    const laneY = h * 0.18 + laneH * (o.lane + 0.5)
    const x = w * 0.22 + o.x * (w * 0.018)
    const size = laneH * 0.55
    if (o.kind === 'block') {
      ctx.fillStyle = '#ff6b6b'
      ctx.fillRect(x - size / 2, laneY - size / 2, size, size)
      ctx.fillStyle = '#c94f4f'
      ctx.fillRect(x - size / 2, laneY + size / 2 - 6, size, 6)
    } else {
      ctx.fillStyle = '#ffd166'
      ctx.beginPath()
      ctx.moveTo(x - size / 2, laneY + size / 2)
      ctx.lineTo(x, laneY - size / 2)
      ctx.lineTo(x + size / 2, laneY + size / 2)
      ctx.closePath()
      ctx.fill()
    }
  }

  // player
  const laneY = h * 0.18 + laneH * (state.lane + 0.5)
  const px = w * 0.22
  const py = laneY - state.playerY * 28
  const size = laneH * 0.5
  ctx.fillStyle = state.status === 'crashed' ? '#888' : '#4ecdc4'
  ctx.beginPath()
  ctx.roundRect(px - size / 2, py - size / 2, size, size, 8)
  ctx.fill()
  ctx.fillStyle = '#0f2b28'
  ctx.fillRect(px - size / 2 + 6, py - size / 2 + 6, size - 12, 6)

  // HUD strip
  ctx.fillStyle = 'rgba(0,0,0,0.45)'
  ctx.fillRect(0, 0, w, 34)
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 14px system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillText(`Score ${state.score}`, 12, 17)
  ctx.fillText(`Dist ${state.distance.toFixed(1)}m`, 130, 17)
  ctx.fillText(`Risk ${state.risk.toFixed(0)}`, 260, 17)
  const active = state.flags.filter((f) => f.active).map((f) => FLAG_DEFS[f.id].label).join(', ')
  ctx.fillStyle = '#ffd166'
  ctx.fillText(active ? `FLAGS: ${active}` : 'FLAGS: none', 380, 17)
  if (reduced) {
    ctx.fillStyle = '#9be8e0'
    ctx.fillText('REDUCED MOTION', w - 150, 17)
  }

  if (state.status === 'crashed') {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 32px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('CRASHED', w / 2, h / 2 - 10)
    ctx.font = '16px system-ui, sans-serif'
    ctx.fillText('Press R to restart', w / 2, h / 2 + 24)
    ctx.textAlign = 'left'
  }
}

export function flagButtonLabel(id: FlagId, active: boolean, nowMs: number, toggledAtMs: number): string {
  const def = FLAG_DEFS[id]
  const cd = Math.max(0, toggledAtMs + def.cooldownMs - nowMs)
  return `${active ? '●' : '○'} ${def.label}${cd > 0 ? ` (${(cd / 1000).toFixed(1)}s)` : ''}`
}
