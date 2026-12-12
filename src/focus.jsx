// Focus tools: right-answer chime + confetti (mutable), focus mode, and a Pomodoro timer in the header.
import { useEffect, useState } from 'react'
import { getState, update, useStore } from './store.js'
import { Icon } from './ui.jsx'

let ctx
function chime(notes = [660, 880]) {
  if (getState().sound === false) return
  try {
    ctx ||= new AudioContext()
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.12
      o.type = 'sine'; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.4)
    })
  } catch { /* no audio on this device */ }
}

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = document.createElement('canvas'), d = devicePixelRatio || 1
  c.className = 'confetti'; c.width = innerWidth * d; c.height = innerHeight * d
  document.body.append(c)
  const g = c.getContext('2d'), cols = ['#1fb58f', '#8fe3c9', '#f5b83d', '#e8740f', '#2f6fe4', '#d65aa0']
  const ps = Array.from({ length: 70 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.55, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 11 - 4, r: Math.random() * 6, s: 4 + Math.random() * 5, c: cols[Math.floor(Math.random() * cols.length)] }))
  const t0 = performance.now()
  const draw = (now) => {
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight)
    for (const p of ps) { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += 0.1; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore() }
    if (now - t0 < 1400) requestAnimationFrame(draw); else c.remove()
  }
  requestAnimationFrame(draw)
}

export const cheer = () => { chime(); confetti() }

// Sound and focus switches, shown on practice and lesson screens.
export function FocusBar() {
  const s = useStore()
  const sound = s.sound !== false
  return (
    <div className="row focusbar">
      <button className="btn" aria-pressed={sound} onClick={() => update(() => ({ sound: !sound }))}><Icon n={sound ? 'sound' : 'mute'} />{sound ? 'Sound on' : 'Sound off'}</button>
      <button className="btn" aria-pressed={!!s.focus} onClick={() => update(() => ({ focus: !s.focus }))}><Icon n="focus" />{s.focus ? 'Exit focus mode' : 'Focus mode'}</button>
    </div>
  )
}

// Pomodoro: 25 minutes of focus, then a 5-minute break. State lives in the store so it survives reloads.
const LEN = { focus: 25 * 60e3, break: 5 * 60e3 }
const mmss = (ms) => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }

export function Pomodoro() {
  const { pomo } = useStore()
  const [open, setOpen] = useState(false)
  const [, tick] = useState(0)
  const left = !pomo ? 0 : pomo.paused != null ? pomo.paused : pomo.end - Date.now()
  useEffect(() => {
    if (!pomo || pomo.paused != null || pomo.over) return
    const h = setInterval(() => {
      if (pomo.end - Date.now() <= 0) { chime([880, 660, 880]); update(() => ({ pomo: { ...pomo, over: true } })); setOpen(true) }
      tick((x) => x + 1)
    }, 1000)
    return () => clearInterval(h)
  }, [pomo])
  const start = (mode) => update(() => ({ pomo: { mode, end: Date.now() + LEN[mode], paused: null } }))
  const running = pomo && !pomo.over
  return (
    <div className="pomo">
      <button className={`round ${running ? 'on' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}
        aria-label={running ? `${pomo.mode === 'focus' ? 'Focus' : 'Break'} timer, ${mmss(left)} left` : 'Focus timer'}>
        {running ? <small>{mmss(left)}</small> : <Icon n="timer" />}
      </button>
      {open && (
        <div className="pomo-pop card" role="dialog" aria-label="Focus timer">
          {pomo?.over ? <b>{pomo.mode === 'focus' ? 'Nice work! Take a 5-minute break.' : 'Break over. Ready to focus?'}</b>
            : running ? <b>{pomo.mode === 'focus' ? 'Focus' : 'Break'}: {mmss(left)} left</b>
            : <b>Study in short bursts: 25 minutes, then a 5-minute break.</b>}
          <div className="row">
            {(!running || pomo.over) && <button className="btn main grow" onClick={() => start(pomo?.over && pomo.mode === 'focus' ? 'break' : 'focus')}>
              {pomo?.over && pomo.mode === 'focus' ? 'Start break' : 'Start 25 min'}</button>}
            {running && <button className="btn grow" onClick={() => update(() => ({ pomo: pomo.paused != null ? { ...pomo, end: Date.now() + pomo.paused, paused: null } : { ...pomo, paused: left } }))}>
              {pomo.paused != null ? 'Resume' : 'Pause'}</button>}
            {pomo && <button className="btn grow" onClick={() => { update(() => ({ pomo: null })); setOpen(false) }}>Stop</button>}
          </div>
        </div>
      )}
    </div>
  )
}
