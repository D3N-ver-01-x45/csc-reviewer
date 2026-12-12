import { useState } from 'react'
import { pick, shuffle } from '../content/util.js'
import { Svg, T, Card, useDrag, clamp, ease } from './kit.jsx'

/* ---------- Number series as a staircase ---------- */
const BX = 70, BW = 70, GAP = 20, BASE = 330
function Stairs({ s, show = s.length, scale, jumps = 0, extra }) {
  return <>
    {s.map((v, i) => {
      const h = v * scale, x = BX + i * (BW + GAP), o = clamp(show - i)
      return <g key={i} opacity={o}>
        <rect x={x} y={BASE - h} width={BW} height={h} rx="8" fill="var(--s-ana)" opacity=".85" />
        <T x={x + BW / 2} y={BASE - h - 10} a="middle" s={20} w={700}>{v}</T>
        {i > 0 && jumps > 0 && <T x={x - GAP / 2} y={BASE + 30} a="middle" s={16} w={700} c="var(--b)" o={clamp(jumps * s.length - i)}>+{v - s[i - 1]}</T>}
      </g>
    })}
    {extra}
  </>
}
function SeriesTask({ p, solve, say }) {
  const [v, setV] = useState(p.s[4])
  const x = BX + 5 * (BW + GAP)
  const { svg, handle } = useDrag((pt) => setV(Math.max(1, Math.round((BASE - pt.y) / p.scale))), () => {
    if (v === p.next) solve(`Yes, ${p.next}. ${p.rule}`)
    else say(`That makes a jump of +${v - p.s[4]}. The jumps were ${p.jumps.join(', ')}. What comes next?`)
  })
  return (
    <svg viewBox="0 0 640 380" ref={svg}>
      <Stairs s={p.s} scale={p.scale} jumps={1} />
      <rect x={x} y={BASE - v * p.scale} width={BW} height={v * p.scale} rx="8" fill="var(--teal)" {...handle} />
      <T x={x + BW / 2} y={BASE - v * p.scale - 10} a="middle" s={22} w={700}>{v}</T>
      <T x={x + BW / 2} y={BASE + 30} a="middle" s={16} w={700} c="var(--teal)">+{v - p.s[4]}</T>
      <path d={`M${x + 20} ${BASE - v * p.scale + 18}l15 -12l15 12`} stroke="#fff" strokeWidth="3" fill="none" pointerEvents="none" />
    </svg>
  )
}
export const series = {
  title: 'Number series: watch the jumps', section: 'analytical',
  make: () => {
    const a = 2 + Math.floor(Math.random() * 6), d = pick([1, 2, 3])
    const s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] + d * i)
    const next = s[4] + 5 * d
    return { s, next, d, jumps: s.slice(1).map((v, i) => `+${v - s[i]}`), scale: 240 / next, rule: `The jumps grow by ${d}: next jump is +${5 * d}.` }
  },
  steps: [
    { dur: 2.2, cap: () => 'Each number is a step on a staircase.', hint: () => 'Look at how much each step climbs.', view: (p, t) => <Stairs s={p.s} scale={p.scale} show={t * 5.5} /> },
    { dur: 2.2, cap: (p) => `The climbs are ${p.jumps.join(', ')}.`, hint: () => 'Write the jump between each pair. That is the secret rule.', view: (p, t) => <Stairs s={p.s} scale={p.scale} jumps={t} /> },
    { dur: 1.4, cap: (p) => `The jumps themselves grow by ${p.d} each time.`, hint: () => 'When jumps change, look at how they change.', view: (p) => <Stairs s={p.s} scale={p.scale} jumps={1} /> },
    { cap: () => 'Your turn: drag the last step up or down to the next number.', hint: () => 'Let go when you think it\'s right.', Task: SeriesTask },
    { dur: 1, cap: (p) => `${p.s.join(', ')}, ${p.next}`, hint: (p) => p.rule, view: (p) => <Stairs s={[...p.s, p.next]} scale={p.scale} jumps={1} /> },
  ],
}

/* ---------- Analogy: same link, same sentence ---------- */
const LINKS = {
  'is used by a': [['gavel', 'judge'], ['ladle', 'cook'], ['chalk', 'teacher'], ['net', 'fisher'], ['wrench', 'mechanic'], ['stethoscope', 'doctor']],
  'is a young': [['puppy', 'dog'], ['kitten', 'cat'], ['calf', 'cow'], ['foal', 'horse'], ['chick', 'hen']],
  'is part of a': [['petal', 'flower'], ['page', 'book'], ['wheel', 'bicycle'], ['branch', 'tree']],
}
function Pair({ y, a, b, rel, o = 1, ro = 1 }) {
  return <g opacity={o}>
    <Card x={40} y={y} text={a} />
    <line x1={196} x2={436} y1={y + 27} y2={y + 27} stroke="var(--teal)" strokeWidth="3" markerEnd="url(#ah)" />
    <T x={316} y={y + 18} a="middle" s={15} w={600} c="var(--teal)" o={ro}>{rel}</T>
    {b != null && <Card x={450} y={y} text={b} />}
  </g>
}
const Arrow = () => <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--teal)" /></marker></defs>
function AnalogyTask({ p, solve, say }) {
  const [got, setGot] = useState(null)
  return (
    <Svg label="Pick the word that completes the second pair">
      <Arrow />
      <Pair y={30} a={p.p1[0]} b={p.p1[1]} rel={p.rel} />
      <Pair y={120} a={p.p2[0]} b={got ?? '?'} rel={p.rel} />
      {p.opts.map((w, i) => (
        <Card key={w} x={20 + i * 155} y={250} w={140} text={w} fill={got === w ? (w === p.p2[1] ? 'color-mix(in srgb, var(--ok) 18%, var(--card))' : 'color-mix(in srgb, var(--bad) 14%, var(--card))') : 'var(--tint)'}
          onClick={() => { setGot(w); if (w === p.p2[1]) solve(`A ${p.p2[0]} ${p.rel} ${w}. Same link, so it fits.`); else say(`Say it: "A ${p.p2[0]} ${p.rel} ${w}." Does that sentence hold? Try another.`) }} />
      ))}
    </Svg>
  )
}
export const analogy = {
  title: 'Analogy: same link, same sentence', section: 'analytical',
  make: () => {
    const rel = pick(Object.keys(LINKS)), [p1, p2, ...rest] = shuffle(LINKS[rel])
    return { rel, p1, p2, opts: shuffle([p2[1], ...rest.slice(0, 3).map((x) => x[1])]) }
  },
  steps: [
    { dur: 1.6, cap: (p) => `${p.p1[0].toUpperCase()} is to ${p.p1[1].toUpperCase()}…`, hint: () => 'Two words with a link between them.', view: (p, t) => <><Arrow /><Pair y={60} a={p.p1[0]} b={p.p1[1]} rel="" o={ease(t)} /></> },
    { dur: 1.6, cap: (p) => `Say the link as a sentence: a ${p.p1[0]} ${p.rel} ${p.p1[1]}.`, hint: () => 'Short and exact. This sentence is your test.', view: (p, t) => <><Arrow /><Pair y={60} a={p.p1[0]} b={p.p1[1]} rel={p.rel} ro={clamp(t * 2)} /></> },
    { cap: (p) => `Your turn: ${p.p2[0].toUpperCase()} is to ___. Tap the word that passes the test.`, hint: () => 'All four choices look similar. Only one makes the same sentence true.', Task: AnalogyTask },
  ],
}

/* ---------- Syllogism: circles inside circles ---------- */
const SYL = [
  { A: 'archived cases', B: 'have a reference number', C: 'appeals', s1: 'All archived cases have a reference number.', s2: 'Some appeals are archived cases.', c: 'Some appeals have a reference number.' },
  { A: 'nurses', B: 'licensed', C: 'volunteers', s1: 'All nurses here are licensed.', s2: 'Some volunteers are nurses.', c: 'Some volunteers are licensed.' },
  { A: 'permits', B: 'signed', C: 'renewals', s1: 'All permits are signed.', s2: 'Some renewals are permits.', c: 'Some renewals are signed.' },
]
function Venn({ p, a = 1, c = 1, dot }) {
  return <>
    <circle cx={260} cy={190} r={150} fill="var(--s-gen)" fillOpacity=".12" stroke="var(--s-gen)" strokeWidth="3" />
    <T x={260} y={28} a="middle" s={16} w={700} c="var(--s-gen)">{p.B}</T>
    <g opacity={a}><circle cx={230} cy={200} r={75} fill="var(--b)" fillOpacity=".18" stroke="var(--b)" strokeWidth="3" /><T x={205} y={185} a="middle" s={16} w={700} c="var(--b)">{p.A}</T></g>
    <g opacity={c}><circle cx={340} cy={240} r={90} fill="var(--a)" fillOpacity=".14" stroke="var(--a)" strokeWidth="3" /><T x={385} y={275} a="middle" s={16} w={700} c="var(--a)">{p.C}</T></g>
    {dot && <circle cx={dot.x} cy={dot.y} r="14" fill="var(--teal)" stroke="var(--card)" strokeWidth="3" />}
  </>
}
function VennTask({ p, solve, say }) {
  const [dot, setDot] = useState({ x: 560, y: 340 })
  const { svg, handle } = useDrag(setDot, (pt) => {
    const inA = Math.hypot(pt.x - 230, pt.y - 200) < 75, inC = Math.hypot(pt.x - 340, pt.y - 240) < 90
    if (inA && inC) solve(`Right where ${p.C} and ${p.A} overlap. And look: it's inside "${p.B}" too.`)
    else say(inA ? `That's one of the ${p.A}, but not one of the ${p.C}.` : inC ? `That's one of the ${p.C}, but not one of the ${p.A}.` : `Put it where it is both one of the ${p.C} and one of the ${p.A}.`)
  })
  return (
    <svg viewBox="0 0 640 380" ref={svg}>
      <Venn p={p} />
      <circle cx={dot.x} cy={dot.y} r="18" fill="var(--teal)" stroke="var(--card)" strokeWidth="4" {...handle} />
      <T x={560} y={372} a="middle" s={13} c="var(--soft)">drag me</T>
    </svg>
  )
}
export const logic = {
  title: 'Conclusions with circles', section: 'analytical',
  make: () => pick(SYL),
  steps: [
    { dur: 1.8, cap: (p) => p.s1, hint: (p) => `"All" puts the ${p.A} circle fully inside.`, view: (p, t) => <Venn p={p} a={ease(t)} c={0} /> },
    { dur: 1.8, cap: (p) => p.s2, hint: (p) => `"Some" means the ${p.C} circle overlaps the ${p.A} circle.`, view: (p, t) => <Venn p={p} c={ease(t)} /> },
    { cap: (p) => `Your turn: drag the dot to one of the ${p.C} that is also one of the ${p.A}.`, hint: () => 'Find the overlap.', Task: VennTask },
    { dur: 1.2, cap: (p) => `So: ${p.c}`, hint: () => 'Only say what the circles force to be true. "All" or "none" would go too far.', view: (p) => <Venn p={p} dot={{ x: 275, y: 225 }} /> },
  ],
}

/* ---------- Symbol rules as a machine ---------- */
function Machine({ p, t, x, y, out, showRule = 1 }) {
  const e = ease(t)
  return <>
    <rect x={220} y={110} width={200} height={120} rx="18" fill="var(--tint)" stroke="var(--s-ana)" strokeWidth="3" />
    <T x={320} y={160} a="middle" s={30} w={700} c="var(--s-ana)">◆</T>
    <T x={320} y={200} a="middle" s={18} w={600} o={showRule}>2 × first − second</T>
    <g transform={`translate(${-80 + 180 * e} 0)`} opacity={1 - clamp(e * 1.4 - 0.4)}><Card x={40} y={60} w={70} text={x} /><Card x={40} y={220} w={70} text={y} /></g>
    {out != null && <g opacity={clamp(t * 2 - 1)}><Card x={480} y={140} w={110} text={out} fill="color-mix(in srgb, var(--teal) 18%, var(--card))" s={22} /></g>}
  </>
}
export const symbolic = {
  title: 'Symbol rules: a little machine', section: 'analytical',
  make: () => { const x = 3 + Math.floor(Math.random() * 7), y = 1 + Math.floor(Math.random() * 5); return { x, y, out: 2 * x - y } },
  steps: [
    { dur: 1.2, cap: () => 'A new symbol is just a machine with a rule.', hint: () => 'Here: x ◆ y means 2x − y.', view: (p) => <Machine p={p} t={0} x={p.x} y={p.y} /> },
    { dur: 2.4, cap: (p) => `${p.x} ◆ ${p.y}: put ${p.x} and ${p.y} in.`, hint: (p) => `2 × ${p.x} − ${p.y} = ${p.out}`, view: (p, t) => <Machine p={p} t={t} x={p.x} y={p.y} out={p.out} /> },
    { view: (p) => <Machine p={p} t={0} x={p.x + 1} y={p.y} />, cap: (p) => `Your turn: what is ${p.x + 1} ◆ ${p.y}?`, hint: () => 'Order matters: the first number gets doubled.', check: (p) => ({ right: 2 * (p.x + 1) - p.y, opts: [2 * (p.x + 1) - p.y, 2 * p.y - (p.x + 1), p.x + 1 + p.y, 2 * (p.x + 1) + p.y] }), yes: (p) => `Yes: 2 × ${p.x + 1} − ${p.y} = ${2 * (p.x + 1) - p.y}.`, no: () => 'Double the first number, then take away the second.' },
    { dur: 1.2, cap: () => 'With two symbols, do the brackets first, then feed the result in.', hint: () => 'One machine at a time, inside out.', view: (p) => <Machine p={p} t={1} x={p.x} y={p.y} out={p.out} /> },
  ],
}
