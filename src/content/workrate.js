// Work-rate lesson: two workers, one job cut into equal parts.
// Ported from the prototype lesson. Each step draws an SVG string for time t in [0,1].
import { lcm, frac, pick, shuffle, makeQ } from './util.js'

export const CTX = {
  paint: { A: 'Painter A', B: 'Painter B', obj: 'wall', verb: 'paints', vb: 'paint', u: 'day', us: 'days' },
  pipe: { A: 'Pipe A', B: 'Pipe B', obj: 'tank', verb: 'fills', vb: 'fill', u: 'hour', us: 'hours' },
  clerk: { A: 'Clerk A', B: 'Clerk B', obj: 'stack of forms', verb: 'encodes', vb: 'encode', u: 'hour', us: 'hours' },
  farm: { A: 'Farmer A', B: 'Farmer B', obj: 'rice field', verb: 'harvests', vb: 'harvest', u: 'day', us: 'days' },
}
export const mk = (a, b, k) => {
  const N = lcm(a, b)
  return { a, b, k, c: CTX[k], N, ra: N / a, rb: N / b, r: N / a + N / b, T: (a * b) / (a + b), Ts: frac(a * b, a + b) }
}
const clamp = (v) => Math.max(0, Math.min(1, v))
const pl = (n, p) => (n == 1 ? p.c.u : p.c.us)
const pt = (n) => (n == 1 ? 'part' : 'parts')

const X0 = 40, Y0 = 44, WW = 560, WH = 118
function wall(p, fills, grid = 1, fade = 1) {
  if (!grid)
    return `<rect x="${X0}" y="${Y0}" width="${WW}" height="${WH}" rx="12" fill="var(--empty)" stroke="var(--line)" stroke-width="2"/>` +
      (fills.f > 0 ? `<rect x="${X0}" y="${Y0}" width="${WW * fills.f}" height="${WH}" rx="12" fill="var(--${fills.w})"/>` : '')
  const cols = p.N <= 12 ? p.N : Math.ceil(p.N / 2), rows = Math.ceil(p.N / cols), g = 6
  const bw = (WW - g * (cols - 1)) / cols, bh = (WH - g * (rows - 1)) / rows
  let s = `<g opacity="${fade}">`
  for (let i = 0; i < p.N; i++) {
    const x = X0 + (i % cols) * (bw + g), y = Y0 + Math.floor(i / cols) * (bh + g), b = fills[i] || { f: 0 }
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="var(--empty)" stroke="var(--line)" stroke-width="2"/>`
    if (b.f > 0) s += `<rect x="${x}" y="${y + bh * (1 - b.f)}" width="${bw}" height="${bh * b.f}" rx="6" fill="var(--${b.w})"/>`
    if (b.d && b.f >= 1) s += `<text x="${x + bw / 2}" y="${y + bh / 2 + 6}" text-anchor="middle" font-size="${bw < 30 ? 13 : 16}" font-weight="700" fill="#fff">${b.d}</text>`
  }
  return s + '</g>'
}
function tok(x, w, label, chip, on) {
  return `<g opacity="${on ? 1 : 0.4}"><circle cx="${x}" cy="210" r="26" fill="var(--${w})"/>
 <text x="${x}" y="219" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">${w.toUpperCase()}</text>
 <text x="${x + 38}" y="204" font-size="17" fill="var(--ink)">${label}</text>
 ${chip ? `<text x="${x + 38}" y="228" font-size="17" font-weight="700" fill="var(--${w})">${chip}</text>` : ''}</g>`
}
const toks = (p, o) =>
  tok(60, 'a', o.la ?? `Alone: ${p.a} ${pl(p.a, p)}`, o.ca, o.aon) +
  tok(340, 'b', o.lb ?? `Alone: ${p.b} ${pl(p.b, p)}`, o.cb, o.bon) +
  (o.tot ? `<text x="610" y="228" text-anchor="end" font-size="19" font-weight="700" fill="var(--ink)">${o.tot}</text>` : '')
const eq = (l1, l2, t) =>
  `<text x="320" y="214" text-anchor="middle" font-size="30" font-weight="700" fill="var(--ink)" opacity="${clamp(t * 3)}">${l1}</text>` +
  (l2 ? `<text x="320" y="248" text-anchor="middle" font-size="22" font-weight="600" fill="var(--soft)" opacity="${clamp(t * 3 - 1)}">${l2}</text>` : '')
function lanes(p, v) {
  const L = 150, LW = 430, mx = Math.max(p.a, p.b), sc = LW / mx, top = 272
  let s = ''
  for (let d = 0; d <= mx; d++) s += `<line x1="${L + d * sc}" x2="${L + d * sc}" y1="${top - 4}" y2="${top + 92}" stroke="var(--line)" stroke-width="${d % 5 ? 1 : 2}"/>`
  s += `<text x="${L}" y="${top + 108}" font-size="13" fill="var(--soft)">0</text><text x="${L + LW}" y="${top + 108}" text-anchor="end" font-size="13" fill="var(--soft)">${mx} ${p.c.us}</text>`
  ;[['A alone', 'a', v.A], ['B alone', 'b', v.B], ['Together', 't', v.T]].forEach(([n, w, val], i) => {
    const y = top + i * 31
    s += `<text x="${L - 12}" y="${y + 16}" text-anchor="end" font-size="15" fill="var(--ink)">${n}</text>`
    if (val == null) return
    const wd = Math.max(0, val * sc)
    s += w == 't'
      ? `<rect x="${L}" y="${y}" width="${wd}" height="11" fill="var(--a)"/><rect x="${L}" y="${y + 11}" width="${wd}" height="11" fill="var(--b)"/>`
      : `<rect x="${L}" y="${y}" width="${wd}" height="22" rx="4" fill="var(--${w})"/>`
  })
  return s
}
const clock = (v, p, s) => `<text x="${X0 + WW}" y="30" text-anchor="end" font-size="16" fill="var(--soft)">${s ?? `Time: ${+v.toFixed(1)} ${v == 1 ? p.c.u : p.c.us}`}</text>`
const nm = (p) => `<text x="${X0}" y="30" font-size="16" fill="var(--soft)">The ${p.c.obj}</text>`
function together(p, P, days) {
  const f = []
  for (let i = 0; i < p.N; i++) { const pos = i % p.r; f.push({ f: clamp(P - i), w: pos < p.ra ? 'a' : 'b', d: days ? Math.floor(i / p.r) + 1 : 0 }) }
  return f
}

export const STEPS = [
  { dur: 2.6, cap: (p) => `${p.c.A} ${p.c.verb} the whole ${p.c.obj} alone in ${p.a} ${pl(p.a, p)}.`, hint: () => `Blue is A. The bar at the bottom is A's time.`,
    draw: (p, t) => nm(p) + clock(t * p.a, p) + wall(p, { f: t, w: 'a' }, 0) + toks(p, { aon: 1, lb: '?' }) + lanes(p, { A: t * p.a }) },
  { dur: 2.6, cap: (p) => `${p.c.B} ${p.c.verb} the same ${p.c.obj} alone in ${p.b} ${pl(p.b, p)}.`, hint: (p) => (p.b < p.a ? `B's bar is shorter, so B is the faster worker.` : `B's bar is longer, so B is the slower worker.`),
    draw: (p, t) => nm(p) + clock(t * p.b, p) + wall(p, { f: t, w: 'b' }, 0) + toks(p, { bon: 1 }) + lanes(p, { A: p.a, B: t * p.b }) },
  { dur: 1.6, cap: (p) => `Cut the ${p.c.obj} into ${p.N} equal parts.`, hint: (p) => `${p.N} is the smallest number that both ${p.a} and ${p.b} divide into evenly.`,
    draw: (p, t) => nm(p) + wall(p, { f: 0 }, 0) + wall(p, [], 1, t) + toks(p, {}) + lanes(p, { A: p.a, B: p.b }) },
  { dur: 2.2, cap: (p) => `${p.c.A} does ${p.ra} ${pt(p.ra)} each ${p.c.u}.`, hint: (p) => `${p.N} parts ÷ ${p.a} ${pl(p.a, p)} = ${p.ra} per ${p.c.u}.`,
    draw: (p, t) => { const f = []; for (let i = 0; i < p.ra; i++) f.push({ f: clamp(t * 1.15 * p.ra - i), w: 'a' }); return nm(p) + clock(Math.min(1, t * 1.15), p) + wall(p, f) + toks(p, { aon: 1, ca: t > 0.6 ? `${p.ra} ${pt(p.ra)} / ${p.c.u}` : '' }) + lanes(p, { A: p.a, B: p.b }) } },
  { dur: 2.2, cap: (p) => `${p.c.B} does ${p.rb} ${pt(p.rb)} each ${p.c.u}.`, hint: (p) => `${p.N} parts ÷ ${p.b} ${pl(p.b, p)} = ${p.rb} per ${p.c.u}.`,
    draw: (p, t) => { const f = []; for (let i = 0; i < p.rb; i++) f.push({ f: clamp(t * 1.15 * p.rb - i), w: 'b' }); return nm(p) + clock(Math.min(1, t * 1.15), p) + wall(p, f) + toks(p, { bon: 1, ca: `${p.ra} ${pt(p.ra)} / ${p.c.u}`, cb: t > 0.6 ? `${p.rb} ${pt(p.rb)} / ${p.c.u}` : '' }) + lanes(p, { A: p.a, B: p.b }) } },
  { dur: 0.4, check: (p) => ({ right: p.r, opts: [p.r, p.ra * p.rb, p.N, Math.abs(p.ra - p.rb) || p.r + 1] }),
    yes: (p) => `Yes: ${p.ra} + ${p.rb} = ${p.r}. Both work during the same ${p.c.u}, so their parts add up.`,
    no: (p) => `Not quite. In one ${p.c.u}, A does ${p.ra} and B does ${p.rb}, at the same time. What do they make together?`,
    cap: (p) => `If they work at the same time, how many parts get done each ${p.c.u}?`, hint: () => `Tap your answer.`,
    draw: (p) => nm(p) + wall(p, []) + toks(p, { aon: 1, bon: 1, ca: `${p.ra} ${pt(p.ra)} / ${p.c.u}`, cb: `${p.rb} ${pt(p.rb)} / ${p.c.u}`, tot: '= ?' }) + lanes(p, { A: p.a, B: p.b }) },
  { dur: 0, cap: (p) => `Together they do ${p.ra} + ${p.rb} = ${p.r} parts each ${p.c.u}.`, hint: (p) => `The number on each part shows which ${p.c.u} it got done.`,
    draw: (p, t) => nm(p) + clock(t * p.T, p) + wall(p, together(p, t * p.N, 1)) + toks(p, { aon: 1, bon: 1, ca: `${p.ra} ${pt(p.ra)} / ${p.c.u}`, cb: `${p.rb} ${pt(p.rb)} / ${p.c.u}`, tot: `= ${p.r} / ${p.c.u}` }) + lanes(p, { A: p.a, B: p.b, T: t * p.T }) },
  { dur: 1.6, cap: (p) => `${p.N} parts ÷ ${p.r} per ${p.c.u} = ${p.Ts} ${pl(p.T, p)}.`, hint: (p) => `Together is faster than even the faster worker alone (${Math.min(p.a, p.b)} ${pl(Math.min(p.a, p.b), p)}).`,
    draw: (p, t) => nm(p) + clock(0, p, `Done in ${p.Ts} ${pl(p.T, p)}`) + wall(p, together(p, p.N, 1)) + eq(`${p.N} ÷ ${p.r} = ${p.Ts}`, `parts ÷ parts per ${p.c.u} = ${p.c.us}`, t) + lanes(p, { A: p.a, B: p.b, T: p.T }) },
  { dur: 2, cap: () => `Shortcut for two workers: multiply the times, then divide by their sum.`, hint: () => `Use it once the picture makes sense. It gives the same answer.`,
    draw: (p, t) => nm(p) + clock(0, p, `Done in ${p.Ts} ${pl(p.T, p)}`) + wall(p, together(p, p.N, 1)) + eq(`${p.a} × ${p.b} ÷ (${p.a} + ${p.b})`, `= ${p.a * p.b} ÷ ${p.a + p.b} = ${p.Ts}`, t) + lanes(p, { A: p.a, B: p.b, T: p.T }) },
]
export const durOf = (s, p) => s.dur || 1.6 + p.T * 0.9

const PAIRS = [], PAIRS2 = [], TRIPLES = []
for (let a = 2; a <= 15; a++) for (let b = a + 1; b <= 15; b++) {
  const L = lcm(a, b)
  if (L <= 24 && b <= 12) PAIRS.push([a, b])
  else if (L <= 60) PAIRS2.push([a, b])
  for (let c = b + 1; c <= 15; c++) if (lcm(L, c) <= 60) TRIPLES.push([a, b, c])
}
const TPL = [
  (p) => `${p.c.A} ${p.c.verb} a ${p.c.obj} alone in ${p.a} ${p.c.us}. ${p.c.B} does it alone in ${p.b} ${p.c.us}. Working together, how many ${p.c.us} will it take?`,
  (p) => `It takes ${p.c.A} ${p.a} ${p.c.us} to ${p.c.vb} a ${p.c.obj}, and ${p.c.B} ${p.b} ${p.c.us}. If both start at the same time, when is the job done?`,
  (p) => `Working alone, ${p.c.B} needs ${p.b} ${p.c.us} to ${p.c.vb} a ${p.c.obj}, while ${p.c.A} needs ${p.a}. How long if they work together?`,
]
const unit = (c) => (v) => `${v} ${v === '1' ? c.u : c.us}`

// Level 1: obvious traps. Level 2: bigger numbers, traps that land close to the answer.
// Level 3: three workers, where the two-worker answer is the main trap.
export function workRateQ(level = 1) {
  if (level >= 3) return threeQ()
  const [x, y] = pick(level === 2 ? PAIRS2 : PAIRS), sw = Math.random() < 0.5
  const p = mk(sw ? y : x, sw ? x : y, pick(Object.keys(CTX)))
  const lo = Math.min(p.a, p.b), u = p.c.us, U = unit(p.c)
  const near = [
    { label: U(`${lo}`), why: `That is the faster worker alone. With help, the job ends sooner than ${lo} ${u}.` },
    { label: U(frac(p.a + p.b, p.a * p.b)), why: `${frac(p.a + p.b, p.a * p.b)} is how much of the job gets done in one ${p.c.u}, not how long the whole job takes. Flip it.` },
    { label: U(`${Math.round(p.T)}`), why: `Rounding too early. The exact answer is ${p.Ts}.` },
    { label: U(frac(p.N, p.r + 1)), why: `One part too many per ${p.c.u}. Recount: ${p.ra} + ${p.rb} = ${p.r}.` },
  ]
  const easy = [
    { label: U(`${p.a + p.b}`), why: `Adding the times means one works, then the other. They work at the same time, so it must be faster than either one alone.` },
    { label: U(frac(p.a + p.b, 2)), why: `An average lands between the two times. Two workers together finish sooner than even the faster one (${lo} ${u}).` },
    { label: U(frac(lo, 2)), why: `Halving ${lo} only works if both were as fast as the faster worker. One of them is slower.` },
    { label: U(`${Math.abs(p.a - p.b)}`), why: `Subtracting the times doesn't match anything happening in the job. Think in parts per ${p.c.u}.` },
  ]
  return makeQ({
    section: 'numerical', topic: 'workrate', level, text: pick(TPL)(p),
    right: U(p.Ts),
    wrong: level === 2 ? [...shuffle(near), easy[2]] : easy,
    explain: `${p.N} parts ÷ (${p.ra} + ${p.rb}) per ${p.c.u} = ${p.Ts} ${u}.`,
    replay: { a: p.a, b: p.b, k: p.k },
    show: { kind: 'ruler', whole: lo, wholeLabel: `Faster one alone: ${lo}` },
  })
}

function threeQ() {
  const [a, b, c] = shuffle(pick(TRIPLES)), k = pick(Object.keys(CTX)), C = CTX[k], U = unit(C)
  const N = lcm(lcm(a, b), c), r = N / a + N / b + N / c, two = mk(a, b, k)
  const lo = Math.min(a, b, c)
  return makeQ({
    section: 'numerical', topic: 'workrate', level: 3,
    text: `${C.A} can ${C.vb} a ${C.obj} in ${a} ${C.us}, ${C.B} in ${b} ${C.us}, and a third worker in ${c} ${C.us}. If all three work together, how long will it take?`,
    right: U(frac(N, r)),
    wrong: shuffle([
      { label: U(two.Ts), why: `That is A and B only. The third worker helps too, so it's even faster.` },
      { label: U(frac(lo, 3)), why: `Dividing the fastest time by 3 only works if all three were that fast.` },
      { label: U(frac(N, r - 1)), why: `One part short per ${C.u}. Recount: ${N / a} + ${N / b} + ${N / c} = ${r}.` },
      { label: U(frac(a + b + c, 9)), why: `Averaging the times, then dividing by 3, isn't how rates combine. Add parts per ${C.u}.` },
    ]),
    explain: `Cut the job into ${N} parts. Per ${C.u}: ${N / a} + ${N / b} + ${N / c} = ${r} parts. ${N} ÷ ${r} = ${frac(N, r)} ${C.us}.`,
    show: { kind: 'ruler', whole: lo, wholeLabel: `Fastest alone: ${lo}` },
  })
}
