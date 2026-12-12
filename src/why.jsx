// "Why?" replay: a short animation of the mistake behind one wrong choice.
// Kinds come from q.show ({ kind: 'ruler' | 'jumps' | 'letters', ... }); a question with a ___ blank gets 'swap'.
import { useEffect, useState } from 'react'
import { clamp, ease } from './lessons/kit.jsx'
import { Icon } from './ui.jsx'
import { num } from './content/util.js'

export const whyKind = (q) => q.show?.kind || (q.text.includes('___') && q.topic !== 'series' ? 'swap' : null)

const RED = 'var(--bad)', GREEN = 'var(--ok)'
const at = (t, a, b) => ease((t - a) / (b - a)) // 0..1 progress of a phase

function Ruler({ q, you, right, t }) {
  const { whole, wholeLabel } = q.show
  const Y = num(you), R = num(right), max = Math.max(Y, R, whole || 0) * 1.1 || 1
  const x = (v) => 20 + (300 * v) / max
  const row = (y, v, color, label, p) => (
    <g>
      <rect x="20" y={y} width={300} height="22" rx="6" fill="var(--mint)" opacity=".35" />
      <rect x="20" y={y} width={Math.max(0, x(v) - 20) * p} height="22" rx="6" fill={color} />
      <text x="20" y={y - 6} fontSize="13" fill="var(--soft)">{label}</text>
    </g>
  )
  const pr = at(t, 0.05, 0.4), py = at(t, 0.45, 0.8), gap = clamp((t - 0.85) / 0.1)
  return (
    <svg viewBox="0 0 340 150" role="img" aria-label={`Your answer ${you} compared with the right answer ${right}`}>
      {whole > 0 && <>
        <line x1={x(whole)} x2={x(whole)} y1="12" y2="138" stroke="var(--soft)" strokeDasharray="4 4" />
        <text x={x(whole)} y="10" fontSize="12" textAnchor={x(whole) > 220 ? 'end' : x(whole) < 120 ? 'start' : 'middle'} fill="var(--soft)">{wholeLabel}</text>
      </>}
      {row(40, R, GREEN, `Right: ${right}`, pr)}
      {row(100, Y, RED, `You: ${you}`, py)}
      <rect x={Math.min(x(R), x(Y))} y="36" width={Math.abs(x(Y) - x(R))} height="90" fill={RED} opacity={0.15 * gap} />
    </svg>
  )
}

function Jumps({ q, you, right, t }) {
  const s = q.show.seq, all = [...s, num(right)]
  const ratio = s[1] / s[0], times = s[0] !== 0 && Number.isInteger(ratio) && ratio > 1 && s.every((v, i) => !i || v === s[i - 1] * ratio)
  const lab = (a, b) => (times && Number.isInteger(b / a) ? `×${b / a}` : `${b - a >= 0 ? '+' : '−'}${Math.abs(b - a)}`)
  const n = s.length, gx = 290 / n, X = (i) => 26 + i * gx
  const box = (i, v, color, y, o) => (
    <g opacity={o} key={`${i}${y}`}>
      <rect x={X(i) - 22} y={y} width="44" height="30" rx="8" fill="var(--card)" stroke={color} strokeWidth="2" />
      <text x={X(i)} y={y + 20} fontSize="14" fontWeight="700" textAnchor="middle" fill="var(--ink)">{v}</text>
    </g>
  )
  const arc = (i, j, y, up, text, color, o) => (
    <g opacity={o} key={`a${i}${y}`}>
      <path d={`M${X(i)} ${y} Q${(X(i) + X(j)) / 2} ${y + (up ? -26 : 26)} ${X(j)} ${y}`} fill="none" stroke={color} strokeWidth="2" />
      <text x={(X(i) + X(j)) / 2} y={y + (up ? -20 : 32)} fontSize="12" fontWeight="700" textAnchor="middle" fill={color}>{text}</text>
    </g>
  )
  const step = 0.55 / (n - 1)
  return (
    <svg viewBox="0 0 340 170" role="img" aria-label={`The jumps in the series. Right next number ${right}, you picked ${you}`}>
      {s.map((v, i) => box(i, v, 'var(--mint)', 60, 1))}
      {s.slice(1).map((v, i) => arc(i, i + 1, 60, true, lab(s[i], v), 'var(--soft)', at(t, i * step, (i + 1) * step)))}
      {arc(n - 1, n, 60, true, lab(s[n - 1], all[n]), GREEN, at(t, 0.6, 0.72))}
      {box(n, right, GREEN, 60, at(t, 0.6, 0.72))}
      {arc(n - 1, n, 90, false, lab(s[n - 1], num(you)), RED, at(t, 0.78, 0.9))}
      {box(n, you, RED, 130, at(t, 0.78, 0.9))}
    </svg>
  )
}

function Swap({ q, you, right, t }) {
  const [a, b = ''] = (q.show?.text || q.text).split('___')
  const out = t > 0.55, o = out ? at(t, 0.6, 0.8) : at(t, 0.05, 0.25)
  return (
    <p className="why-swap" aria-label={`${a}${right}${b}`}>
      {a}
      <span style={{ color: out ? GREEN : RED, textDecoration: !out && t > 0.35 ? 'line-through' : 'none', opacity: o, fontWeight: 700, borderBottom: '2px solid currentColor' }}>
        {out ? right : you}
      </span>
      {b}
    </p>
  )
}

function Letters({ you, right, t }) {
  let i = 0, j = 0
  while (i < you.length && i < right.length && you[i] === right[i]) i++
  while (j < you.length - i && j < right.length - i && you[you.length - 1 - j] === right[right.length - 1 - j]) j++
  const row = (w, color, p) => (
    <div className="why-letters">
      <b style={{ color, flexBasis: '100%' }}>{color === RED ? 'You' : 'Right'}</b>
      {[...w].map((ch, k) => {
        const bad = k >= i && k < w.length - j
        return <span key={k} style={{ opacity: clamp(p * w.length - k), borderColor: bad && t > 0.75 ? color : 'var(--mint)', color: bad && t > 0.75 ? color : 'var(--ink)' }}>{ch}</span>
      })}
    </div>
  )
  return <div>{row(you, RED, at(t, 0, 0.35))}{row(right, GREEN, at(t, 0.35, 0.7))}</div>
}

const KINDS = { ruler: Ruler, jumps: Jumps, swap: Swap, letters: Letters }

export function Why({ q, you, note }) {
  const [t, setT] = useState(0), [run, setRun] = useState(0)
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setT(1); return }
    let raf, t0
    const tick = (now) => { t0 ??= now; const v = Math.min(1, (now - t0) / 3200); setT(v); if (v < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run])
  const K = KINDS[whyKind(q)]
  const right = q.choices.find((c) => c.ok).label
  const why = q.choices.find((c) => c.label === you)?.why
  if (!K) return null
  return (
    <div className="why">
      <K q={q} you={you} right={right} t={t} />
      {note && t === 1 && why && <p className="why-note">{why}</p>}
      <button className="btn" onClick={() => setRun((r) => r + 1)}><Icon n="replay" />Replay</button>
    </div>
  )
}
