import { useState } from 'react'
import { STEPS as WR, mk, CTX } from '../content/workrate.js'
import { pick, frac, lcm } from '../content/util.js'
import { Svg, Slider, T, clamp, ease } from './kit.jsx'

/* ---------- Work problems (ported prototype + a drag step) ---------- */
const wrStep = (s) => ({
  cap: s.cap, hint: s.hint, dur: s.dur, durOf: (p) => s.dur || 1.6 + p.T * 0.9,
  view: (p, t) => <g dangerouslySetInnerHTML={{ __html: s.draw(p, t) }} />,
  ...(s.check ? { check: (p) => ({ right: p.r, opts: s.check(p).opts }), yes: s.yes, no: s.no } : {}),
})
function RunClock({ p, solve, say }) {
  const [v, setV] = useState(0)
  const time = v / p.r
  const fills = Array.from({ length: p.N }, (_, i) => i < v)
  const cols = p.N <= 12 ? p.N : Math.ceil(p.N / 2), rows = Math.ceil(p.N / cols), g = 6, bw = (560 - g * (cols - 1)) / cols, bh = (118 - g * (rows - 1)) / rows
  return (
    <Svg label="Drag the clock until the job is done">
      <T x={40} y={30} c="var(--soft)" s={16}>The {p.c.obj}</T>
      {fills.map((f, i) => {
        const x = 40 + (i % cols) * (bw + g), y = 44 + Math.floor(i / cols) * (bh + g), pos = i % p.r
        return <rect key={i} x={x} y={y} width={bw} height={bh} rx="6" fill={f ? (pos < p.ra ? 'var(--a)' : 'var(--b)') : 'var(--empty)'} stroke="var(--line)" strokeWidth="2" />
      })}
      <T x={320} y={230} a="middle" s={26} w={700}>{`${+time.toFixed(2)} ${time === 1 ? p.c.u : p.c.us}`}</T>
      <T x={320} y={262} a="middle" s={16} c="var(--soft)">{v} of {p.N} parts done</T>
      <Slider max={p.N} value={v} onChange={(n) => { setV(n); if (n === p.N) solve(`Full at ${p.Ts} ${p.c.us}: ${p.N} parts ÷ ${p.r} per ${p.c.u}.`); else say(`Each ${p.c.u} adds ${p.r} parts. Keep going.`) }} />
    </Svg>
  )
}
export const workrate = {
  title: 'Two people, one job', section: 'numerical',
  make: (q) => { const [a, b] = q.a ? [+q.a, +q.b] : pick([[6, 3], [4, 12], [10, 15], [6, 4], [12, 4], [3, 6]]); return mk(a, b, CTX[q.k] ? q.k : pick(Object.keys(CTX))) },
  steps: [...WR.slice(0, 7).map(wrStep),
    { cap: (p) => `Your turn: drag the clock until the ${p.c.obj} is full.`, hint: (p) => `Each ${p.c.u}, together they finish ${p.r} parts.`, Task: RunClock },
    ...WR.slice(7).map(wrStep)],
}

/* ---------- Percent ---------- */
const peso = (v) => `₱${(+v.toFixed(2)).toLocaleString('en-PH')}`
function Grid({ shade, show = 100, x0 = 40, y0 = 30, onBox }) {
  return Array.from({ length: 100 }, (_, i) => (
    <rect key={i} x={x0 + (i % 10) * 27} y={y0 + Math.floor(i / 10) * 27} width="23" height="23" rx="4"
      fill={i < shade ? 'var(--b)' : 'var(--empty)'} stroke="var(--line)" strokeWidth="1.5" opacity={i < show ? 1 : 0} onClick={onBox && (() => onBox(i))} />
  ))
}
function PercentTask({ p, solve, say }) {
  const [v, setV] = useState(0)
  return (
    <Svg label="Drag to shade the percent">
      <Grid shade={v} />
      <T x={340} y={80} s={18} c="var(--soft)">Whole: {peso(p.B)}</T>
      <T x={340} y={130} s={30} w={700}>{v}%</T>
      <T x={340} y={170} s={24} w={700} c="var(--b)">= {peso((v * p.B) / 100)}</T>
      <Slider y={340} max={100} value={v} onChange={(n) => { setV(n); if (n === p.pct) solve(`Yes: ${p.pct} boxes, each ${peso(p.B / 100)}, make ${peso(p.ans)}.`); else say(n < p.pct ? 'A little more.' : 'Too far. Pull back.') }} />
    </Svg>
  )
}
export const percent = {
  title: 'Percent: 100 little boxes', section: 'numerical',
  make: () => { const B = pick([200, 400, 500, 800, 1000, 1200, 1500, 2000]), pct = pick([10, 20, 25, 30, 40, 60, 75]); return { B, pct, ans: (B * pct) / 100, up: pick([10, 20, 25]) } },
  steps: [
    { dur: 1.8, cap: () => 'Think of any whole as 100 small boxes.', hint: () => 'Percent means "out of 100".', view: (p, t) => <Grid shade={0} show={t * 100} /> },
    { dur: 2, cap: (p) => `${p.pct}% means ${p.pct} boxes out of 100.`, hint: () => 'Count them in rows of 10.', view: (p, t) => <><Grid shade={Math.round(ease(t) * p.pct)} /><T x={340} y={130} s={30} w={700}>{Math.round(ease(t) * p.pct)}%</T></> },
    { dur: 1.6, cap: (p) => `The whole is ${peso(p.B)}, so each box is worth ${peso(p.B / 100)}.`, hint: (p) => `${peso(p.B)} ÷ 100 = ${peso(p.B / 100)}`, view: (p, t) => <><Grid shade={p.pct} /><T x={340} y={80} s={18} c="var(--soft)">Whole: {peso(p.B)}</T><T x={340} y={130} s={24} w={700} o={clamp(t * 2)}>1 box = {peso(p.B / 100)}</T></> },
    { cap: (p) => `Your turn: drag to show ${p.pct}% of ${peso(p.B)}.`, hint: () => 'Watch the boxes fill as you drag.', Task: PercentTask },
    { dur: 1.6, cap: (p) => `${p.pct} boxes × ${peso(p.B / 100)} = ${peso(p.ans)}.`, hint: () => 'Shortcut: whole ÷ 100 × percent.', view: (p, t) => <><Grid shade={p.pct} /><T x={340} y={130} s={26} w={700} o={clamp(t * 2)}>{p.pct} × {peso(p.B / 100)}</T><T x={340} y={175} s={30} w={700} c="var(--b)" o={clamp(t * 2 - 0.5)}>= {peso(p.ans)}</T></> },
    {
      dur: 3.2, cap: (p) => `Trap: up ${p.up}% then down ${p.up}% does not cancel.`, hint: (p) => `The drop is ${p.up}% of the bigger amount, so you end lower.`,
      view: (p, t) => {
        const w0 = 360, k = p.up / 100, up = w0 * (1 + k), down = up * (1 - k)
        const a = ease(clamp(t * 2)), b = ease(clamp(t * 2 - 1))
        const cur = w0 + (up - w0) * a - (up - down) * b
        return <>
          <T x={40} y={60} s={16} c="var(--soft)">Start: {peso(p.B)}</T>
          <rect x={40} y={75} width={w0} height={40} rx="8" fill="var(--a)" opacity=".35" />
          <rect x={40} y={140} width={cur} height={40} rx="8" fill="var(--b)" />
          {b > 0 && <rect x={40 + down} y={140} width={(up - down) * b} height={40} fill="var(--bad)" opacity=".5" />}
          <line x1={40 + w0} x2={40 + w0} y1={60} y2={200} stroke="var(--ink)" strokeDasharray="5 5" />
          <T x={40} y={230} s={20} w={700}>{t < 0.5 ? `+${p.up}%: ${peso(p.B * (1 + k))}` : `−${p.up}% of ${peso(p.B * (1 + k))}: ${peso(p.B * (1 + k) * (1 - k))}`}</T>
          {t >= 1 && <T x={40} y={265} s={18} c="var(--bad)">Ends {peso(p.B - p.B * (1 + k) * (1 - k))} below where it started.</T>}
        </>
      },
    },
  ],
}

/* ---------- Fractions ---------- */
const FP = [[2, 3], [3, 4], [2, 5], [4, 6], [2, 6], [3, 5], [4, 5]]
function bar(y, d, n, color, cuts = d, o = 1) {
  const x0 = 60, w = 520
  return <g opacity={o}>
    <rect x={x0} y={y} width={w} height={56} rx="8" fill="var(--empty)" stroke="var(--line)" strokeWidth="2" />
    <rect x={x0} y={y} width={(w * n) / d} height={56} rx="8" fill={color} />
    {Array.from({ length: cuts - 1 }, (_, i) => <line key={i} x1={x0 + (w * (i + 1)) / cuts} x2={x0 + (w * (i + 1)) / cuts} y1={y} y2={y + 56} stroke="var(--ink)" strokeWidth="2" opacity=".55" />)}
  </g>
}
function CutTask({ p, solve, say }) {
  const [k, setK] = useState(1)
  const fits = (d) => k % d === 0
  return (
    <Svg label="Drag to cut both bars into the same number of pieces">
      <T x={60} y={45} s={16} c={fits(p.d1) ? 'var(--ok)' : 'var(--soft)'}>{p.n1}/{p.d1} {fits(p.d1) ? '✓ lines fit' : ''}</T>
      {bar(55, p.d1, p.n1, 'var(--b)', k)}
      <T x={60} y={150} s={16} c={fits(p.d2) ? 'var(--ok)' : 'var(--soft)'}>{p.n2}/{p.d2} {fits(p.d2) ? '✓ lines fit' : ''}</T>
      {bar(160, p.d2, p.n2, 'var(--a)', k)}
      <T x={320} y={270} a="middle" s={22} w={700}>{k} {k === 1 ? 'piece' : 'pieces'} each</T>
      <Slider max={24} value={k} onChange={(n) => {
        const v = Math.max(1, n); setK(v)
        if (v % p.d1 === 0 && v % p.d2 === 0) solve(`${v} works: both colors end exactly on a line.${v !== p.L ? ` ${p.L} is the smallest that works.` : ''}`)
        else say('Keep going until both colored parts end exactly on a cut line.')
      }} />
    </Svg>
  )
}
export const fraction = {
  title: 'Adding fractions with bars', section: 'numerical',
  make: () => {
    for (;;) {
      const [d1, d2] = pick(FP), n1 = 1 + Math.floor(Math.random() * (d1 - 1)), n2 = 1 + Math.floor(Math.random() * (d2 - 1))
      const L = lcm(d1, d2), a = (n1 * L) / d1, b = (n2 * L) / d2
      if (a + b <= L) return { d1, d2, n1, n2, L, a, b }
    }
  },
  steps: [
    { dur: 1.6, cap: (p) => `Here is ${p.n1}/${p.d1}: a bar cut into ${p.d1}, with ${p.n1} shaded.`, hint: () => 'The bottom number is how many pieces. The top is how many you have.', view: (p, t) => bar(55, p.d1, p.n1 * ease(t), 'var(--b)', p.d1) },
    { dur: 1.6, cap: (p) => `And ${p.n2}/${p.d2}: cut into ${p.d2}, with ${p.n2} shaded.`, hint: () => 'The pieces are different sizes, so you can\'t just count them.', view: (p, t) => <>{bar(55, p.d1, p.n1, 'var(--b)')}{bar(160, p.d2, p.n2 * ease(t), 'var(--a)', p.d2)}</> },
    { cap: () => 'Your turn: drag to cut both bars into the same number of pieces.', hint: () => 'Both colored parts must end exactly on a line.', Task: CutTask },
    {
      dur: 2.4, cap: (p) => `In ${p.L}ths: ${p.a} orange + ${p.b} blue pieces.`, hint: () => 'Same size pieces can be added.',
      view: (p, t) => {
        const e = ease(t), x0 = 60, pw = 520 / p.L
        return <>
          {bar(55, p.d1, p.n1, 'var(--b)', p.L)}{bar(160, p.d2, p.n2, 'var(--a)', p.L, 1 - e * 0.6)}
          {Array.from({ length: p.b }, (_, i) => <rect key={i} x={x0 + i * pw + (p.a * pw) * e} y={160 + (105 * e)} width={pw} height={56} fill="var(--a)" stroke="var(--ink)" strokeOpacity=".4" />)}
          {Array.from({ length: p.a }, (_, i) => <rect key={'a' + i} x={x0 + i * pw} y={55 + 210 * e} width={pw} height={56} fill="var(--b)" stroke="var(--ink)" strokeOpacity=".4" opacity={e} />)}
        </>
      },
    },
    { dur: 1.6, cap: (p) => `${p.a}/${p.L} + ${p.b}/${p.L} = ${p.a + p.b}/${p.L} = ${frac(p.a + p.b, p.L)}.`, hint: () => 'Add the tops. Keep the bottom.', view: (p, t) => <>{bar(150, p.L, p.a + p.b, 'var(--teal)', p.L)}<T x={320} y={290} a="middle" s={30} w={700} o={clamp(t * 2)}>{p.n1}/{p.d1} + {p.n2}/{p.d2} = {frac(p.a + p.b, p.L)}</T></> },
  ],
}
