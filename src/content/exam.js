import { genFor, topicsOf } from './questions.js'
import { pick } from './util.js'

// Item counts and time limits follow the CSC's published format. The CSC does not publish a
// per-section split, so the mix below is an estimate (each section's share of the test items),
// and the score is simply the share of items right. Professional has Analytical;
// Sub-Professional has Clerical instead.
const share = (o) => { const t = Object.values(o).reduce((a, b) => a + b); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v / t])) }
export const MOCKS = {
  quick: { name: 'Quick mock', blurb: '20 items, 20 minutes', items: 20, mins: 20, weights: share({ verbal: 6, numerical: 5, analytical: 5, general: 4 }) },
  pro: { name: 'Professional', blurb: '170 items, 3 hours 10 minutes', items: 170, mins: 190, weights: share({ verbal: 43, numerical: 37, analytical: 38, general: 32 }) },
  sub: { name: 'Sub-Professional', blurb: '165 items, 2 hours 40 minutes', items: 165, mins: 160, weights: share({ verbal: 42, numerical: 35, clerical: 38, general: 30 }) },
}
export const WEIGHTS = MOCKS.pro.weights
export const PASS_MARK = 0.8

// Avoid repeating a question inside one exam: retry a few times, then allow it.
export function buildExam(type, levels = {}) {
  const m = MOCKS[type] || MOCKS.quick, secs = Object.keys(m.weights)
  const counts = secs.map((k) => Math.max(1, Math.round(m.weights[k] * m.items)))
  counts[0] += m.items - counts.reduce((a, b) => a + b, 0) // rounding gap goes to the first section
  const seen = new Set()
  return secs.flatMap((k, i) => Array.from({ length: counts[i] }, () => {
    let q
    for (let t = 0; t < 25; t++) { q = genFor(pick(topicsOf(k)), levels); if (!seen.has(q.text)) break }
    seen.add(q.text)
    return q
  }))
}
export function scoreExam(items, answers, weights = WEIGHTS) {
  const by = {}
  items.forEach((q, i) => {
    const b = (by[q.section] ||= { right: 0, n: 0 })
    b.n++
    if (answers[i] != null && q.choices[answers[i]].ok) b.right++
  })
  let num = 0, den = 0
  for (const [k, b] of Object.entries(by)) { num += weights[k] * (b.right / b.n); den += weights[k] }
  return { by, score: num / den }
}
