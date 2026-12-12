import { genSection } from './questions.js'

// Sample Professional-level weights (from the design). The real exam's weights may differ.
export const WEIGHTS = { verbal: 0.3, analytical: 0.35, numerical: 0.3, general: 0.05 }
export const PASS_MARK = 0.8

export function buildExam(total, levels = {}) {
  const secs = Object.keys(WEIGHTS)
  const counts = secs.map((k) => Math.max(1, Math.round(WEIGHTS[k] * total)))
  counts[1] += total - counts.reduce((a, b) => a + b, 0) // put any rounding gap in Analytical
  return secs.flatMap((k, i) => Array.from({ length: counts[i] }, () => genSection(k, levels)))
}
export function scoreExam(items, answers) {
  const by = {}
  items.forEach((q, i) => {
    const b = (by[q.section] ||= { right: 0, n: 0 })
    b.n++
    if (answers[i] != null && q.choices[answers[i]].ok) b.right++
  })
  let num = 0, den = 0
  for (const [k, b] of Object.entries(by)) { num += WEIGHTS[k] * (b.right / b.n); den += WEIGHTS[k] }
  return { by, score: num / den }
}
