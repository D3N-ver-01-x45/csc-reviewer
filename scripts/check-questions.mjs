// Self-check: every generator, many times, must give 4 distinct choices with exactly one right answer.
import assert from 'node:assert/strict'
import { TOPICS } from '../src/content/questions.js'
import { biteList } from '../src/content/plan.js'
import { STEPS, mk } from '../src/content/workrate.js'

for (const [name, t] of Object.entries(TOPICS)) {
  for (let i = 0; i < 2000; i++) {
    const q = t.gen()
    const labels = q.choices.map((c) => c.label)
    assert.equal(q.choices.length, 4, `${name}: needs 4 choices, got ${labels} for "${q.text}"`)
    assert.equal(new Set(labels).size, 4, `${name}: repeated choice ${labels}`)
    assert.equal(q.choices.filter((c) => c.ok).length, 1, `${name}: needs exactly one right answer`)
    assert.ok(q.choices.every((c) => c.ok || c.why), `${name}: every wrong choice needs a why`)
    assert.ok(labels.every((l) => !/NaN|undefined|Infinity/.test(l)) && !/NaN|undefined/.test(q.text), `${name}: bad text ${labels} ${q.text}`)
  }
}
// work-rate math: together time must beat the faster worker
for (const [a, b] of [[6, 3], [4, 12], [5, 10]]) {
  const p = mk(a, b, 'paint')
  assert.ok(p.T < Math.min(a, b))
  assert.equal(p.N / p.r, p.T)
  STEPS.forEach((s) => assert.ok(s.draw(p, 0.5).length > 0))
}
for (let d = 0; d < 28; d++) assert.ok(biteList(d).length > 0)
console.log('All question generators OK')

// mock exam: section counts add up, and the weighted score is right
const { buildExam, scoreExam } = await import('../src/content/exam.js')
for (const n of [20, 50]) assert.equal(buildExam(n).length, n)
const items = buildExam(20)
const all = Object.fromEntries(items.map((q, i) => [i, q.choices.findIndex((c) => c.ok)]))
assert.equal(scoreExam(items, all).score, 1)
assert.equal(scoreExam(items, {}).score, 0)
console.log('Mock exam scoring OK')
