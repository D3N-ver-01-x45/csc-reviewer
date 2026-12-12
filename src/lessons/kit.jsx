// Shared pieces for animated lessons. A lesson is { title, section, make(q) -> p, steps }.
// A step has cap(p) and hint(p), then one of:
//   view(p, t)  - an animation frame for t in [0,1], drawn inside a 640x380 SVG
//   Task        - a component the learner must solve: ({ p, solve, say }) => JSX (own <svg> or HTML)
//   check(p)    - { opts, right } tap-to-answer, with yes(p) / no(p, v) messages
import { useRef, useState } from 'react'

export const clamp = (v) => Math.max(0, Math.min(1, v))
export const ease = (t) => 1 - (1 - clamp(t)) ** 3
export const W = 640, H = 380

export const Svg = ({ children, label, ...rest }) => (
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} {...rest}>{children}</svg>
)

// Pointer drag in SVG coordinates. Returns props for the draggable element (and the svg ref).
export function useDrag(onMove, onEnd) {
  const svg = useRef(null)
  const toSvg = (e) => {
    const s = svg.current, pt = s.createSVGPoint()
    pt.x = e.clientX; pt.y = e.clientY
    return pt.matrixTransform(s.getScreenCTM().inverse())
  }
  const handle = {
    onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); onMove(toSvg(e)) },
    onPointerMove: (e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) onMove(toSvg(e)) },
    onPointerUp: (e) => { onEnd?.(toSvg(e)) },
    style: { cursor: 'grab', touchAction: 'none' },
  }
  return { svg, handle }
}

// A big friendly slider drawn in SVG: value 0..max in whole steps.
export function Slider({ x = 60, y = 320, w = 520, max, value, onChange, onEnd, label }) {
  const { svg, handle } = useDrag((pt) => onChange(Math.round(clamp((pt.x - x) / w) * max)), onEnd)
  const hx = x + (value / max) * w
  return (
    <g ref={(g) => { if (g) svg.current = g.ownerSVGElement }}>
      <rect x={x - 20} y={y - 30} width={w + 40} height={60} fill="transparent" {...handle} />
      <rect x={x} y={y - 5} width={w} height={10} rx="5" fill="var(--mint)" pointerEvents="none" />
      <rect x={x} y={y - 5} width={Math.max(0, hx - x)} height={10} rx="5" fill="var(--teal)" pointerEvents="none" />
      <circle cx={hx} cy={y} r="18" fill="var(--teal)" stroke="var(--card)" strokeWidth="4" pointerEvents="none" />
      {label && <text x={hx} y={y - 28} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--ink)" pointerEvents="none">{label}</text>}
    </g>
  )
}

export const T = ({ x, y, s = 18, w = 400, a = 'start', c = 'var(--ink)', o = 1, children }) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} textAnchor={a} fill={c} opacity={o}>{children}</text>
)

// A word card, used by analogy, filing and paragraph lessons.
export const Card = ({ x, y, w = 150, h = 54, text, fill = 'var(--card)', stroke = 'var(--line)', o = 1, onClick, s = 18 }) => (
  <g opacity={o} onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
    <rect x={x} y={y} width={w} height={h} rx="12" fill={fill} stroke={stroke} strokeWidth="2.5" />
    <text x={x + w / 2} y={y + h / 2 + s / 3} textAnchor="middle" fontSize={s} fontWeight="600" fill="var(--ink)">{text}</text>
  </g>
)

// Tap the items in the right order (filing, paragraph). order: item indexes in correct order.
// why(tapped, expected) explains a wrong tap.
export function OrderTask({ items, order, solve, say, why }) {
  const [done, setDone] = useState([])
  const tap = (i) => {
    if (done.includes(i) || done.length === order.length) return
    if (order[done.length] !== i) return say(why(i, order[done.length]))
    const d = [...done, i]
    setDone(d)
    if (d.length === order.length) solve('That is the right order.')
    else say('Yes. Which comes next?')
  }
  return (
    <div className="stack" style={{ padding: 8 }}>
      {items.map((it, i) => {
        const k = done.indexOf(i)
        return (
          <button key={i} className={`choice ${k >= 0 ? 'ok' : ''}`} onClick={() => tap(i)}>
            <span className="k">{k >= 0 ? k + 1 : '?'}</span>{it}
          </button>
        )
      })}
    </div>
  )
}
