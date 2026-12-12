import { useState } from 'react'
import { pick, shuffle, ri } from '../content/util.js'
import { FIRST, NEAR } from '../content/questions.js'
import { OrderTask, clamp } from './kit.jsx'

const mono = { fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 'calc(var(--cap) * 0.95)', fontWeight: 600, letterSpacing: '.04em' }
const LOOK = [['m', 'rn'], ['e', 'c'], ['a', 'o'], ['n', 'h'], ['l', 'i']]

/* ---------- Spot the difference ---------- */
function makeCompare() {
  const base = `${pick(FIRST)} ${pick(['Mendoza', 'Ramos', 'Navarro', 'Castillo', 'Aquino'])}, ${ri(1000, 9999)} ${pick(['Mabini St.', 'Rizal Ave.', 'Luna St.'])}`
  for (;;) {
    const kind = pick(['digits', 'look'])
    let v = base
    if (kind === 'digits') v = base.replace(/(\d)(\d)/, (m, x, y) => (x === y ? m : y + x))
    else { const [a, b] = pick(LOOK); const i = base.indexOf(a, 1); if (i > 0) v = base.slice(0, i) + b + base.slice(i + a.length) }
    if (v !== base) { let d = 0; while (base[d] === v[d]) d++; return { base, v, d } }
  }
}
const chunks = (s) => s.split(/(?<=,) | (?=\d)|(?<=\d) /)
function Lines({ p, scan = 0, showDiff }) {
  const a = chunks(p.base), b = chunks(p.v)
  return <div style={{ padding: 14 }}>
    {[a, b].map((line, r) => <div key={r} className="row" style={{ gap: 8, marginBottom: 10 }}>
      {line.map((c, i) => {
        const seen = scan * line.length > i, same = a[i] === b[i]
        return <span key={i} style={{ ...mono, padding: '6px 10px', borderRadius: 10, border: '2px solid', borderColor: seen ? (same ? 'var(--ok)' : 'var(--bad)') : 'var(--line)', background: seen && !same && showDiff ? 'color-mix(in srgb, var(--bad) 12%, var(--card))' : 'var(--card)' }}>{c}</span>
      })}
    </div>)}
  </div>
}
function DiffTask({ p, solve, say }) {
  const [hit, setHit] = useState(null)
  return <div style={{ padding: 14 }}>
    <div style={{ ...mono, marginBottom: 8 }}>{p.base}</div>
    <div className="row" style={{ gap: 2 }}>
      {[...p.v].map((ch, i) => <button key={i} onClick={() => { setHit(i); const ok = i === p.d || (i === p.d + 1 && p.v[p.d + 1] !== p.base[p.d + 1]); if (ok) solve(`Found it: "${p.base.slice(p.d, p.d + 2)}" became "${p.v.slice(p.d, p.d + 2)}".`); else say('Those match. Go chunk by chunk, letter by letter.') }}
        style={{ ...mono, minWidth: 22, minHeight: 40, padding: '0 3px', border: '2px solid', borderRadius: 6, borderColor: hit === i ? (i === p.d ? 'var(--ok)' : 'var(--bad)') : 'transparent', background: 'var(--tint)', cursor: 'pointer' }}>{ch === ' ' ? ' ' : ch}</button>)}
    </div>
  </div>
}
export const compare = {
  title: 'Spot the difference, chunk by chunk', section: 'clerical',
  make: makeCompare,
  steps: [
    { html: true, dur: 1, cap: () => 'Two lines. Are they exactly the same?', hint: () => 'Reading whole lines is how mistakes slip by.', view: (p) => <Lines p={p} /> },
    { html: true, dur: 2.4, cap: () => 'Break each line into chunks and check one chunk at a time.', hint: () => 'Name, then number, then street.', view: (p, t) => <Lines p={p} scan={clamp(t * 1.1)} showDiff /> },
    { html: true, cap: () => 'Your turn: tap the exact letter or digit that changed in the second line.', hint: () => 'Watch for rn and m, c and e, and swapped digits.', Task: DiffTask },
  ],
}

/* ---------- Alphabetical filing ---------- */
const prefix = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i }
function Names({ p, hl = 0 }) {
  return <div className="stack" style={{ padding: 10 }}>{p.names.map((n, i) => {
    const k = hl ? Math.min(n.length, p.common + 1) : 0
    return <div key={i} className="choice" style={{ cursor: 'default' }}><span className="k">?</span><span><span style={{ background: k ? 'var(--mint)' : 'transparent', borderRadius: 6 }}>{n.slice(0, k)}</span>{n.slice(k)}</span></div>
  })}</div>
}
export const filing = {
  title: 'Filing: read until the letters differ', section: 'clerical',
  make: () => {
    const names = shuffle(pick(NEAR)).slice(0, 4).map((l, i) => `${l}, ${shuffle(FIRST)[i]}`)
    const sorted = [...names].sort((a, b) => a.localeCompare(b))
    const common = Math.min(...sorted.slice(1).map((n, i) => prefix(n, sorted[i])))
    return { names, order: sorted.map((n) => names.indexOf(n)), sorted, common }
  },
  steps: [
    { html: true, dur: 1, cap: () => 'These last names start the same way.', hint: () => 'The first letter won\'t decide. Keep reading.', view: (p) => <Names p={p} /> },
    { html: true, dur: 1.2, cap: (p) => `Skip the letters they share. Compare at letter ${p.common + 1}.`, hint: () => 'A shorter name comes first: Rey before Reyes.', view: (p) => <Names p={p} hl /> },
    { html: true, cap: () => 'Your turn: tap the names from A to Z.', hint: () => 'Last name first, then first name.', Task: ({ p, solve, say }) => <OrderTask items={p.names} order={p.order} solve={solve} say={say} why={(got, want) => `Compare "${p.names[got].split(',')[0]}" and "${p.names[want].split(',')[0]}" letter by letter. The first different letter decides.`} /> },
  ],
}
