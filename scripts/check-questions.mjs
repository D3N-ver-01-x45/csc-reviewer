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
const { MOCKS } = await import('../src/content/exam.js')
for (const [k, m] of Object.entries(MOCKS)) {
  const ex = buildExam(k)
  assert.equal(ex.length, m.items, k)
  assert.ok(Math.abs(Object.values(m.weights).reduce((a, b) => a + b) - 1) < 1e-9, `${k} weights sum to 1`)
  const secs = new Set(ex.map((q) => q.section))
  assert.equal(secs.has('analytical'), k !== 'sub', `${k}: Analytical only in Professional`)
  assert.equal(secs.has('clerical'), k === 'sub', `${k}: Clerical only in Sub-Professional`)
  console.log(`${k}: ${ex.length} items, ${ex.length - new Set(ex.map((q) => q.text)).size} repeats`)
}
const items = buildExam('quick')
const all = Object.fromEntries(items.map((q, i) => [i, q.choices.findIndex((c) => c.ok)]))
assert.equal(scoreExam(items, all).score, 1)
assert.equal(scoreExam(items, {}).score, 0)
console.log('Mock exam scoring OK')

// harder levels: still exactly one right answer, and no two choices with the same value
const val = (l) => {
  if (!/^₱?[\d,]+(\.\d+)?( \d+\/\d+)?( [a-z]+)?$|^\d+\/\d+( [a-z]+)?$/.test(l)) return l // plain text choice
  const m = l.replace(/[₱,]/g, '').replace(/\s+[a-zA-Z].*$/, '').match(/^(\d+)(?: (\d+)\/(\d+))?$|^(\d+)\/(\d+)$|^(\d+(?:\.\d+)?)/)
  if (!m) return l
  if (m[4]) return +m[4] / +m[5]
  if (m[2]) return +m[1] + +m[2] / +m[3]
  return +(m[1] ?? m[6])
}
for (const [name, t] of Object.entries(TOPICS)) for (const lv of [1, 2, 3]) for (let i = 0; i < 1500; i++) {
  const q = t.gen(lv)
  const vals = q.choices.map((c) => String(typeof val(c.label) === 'number' ? val(c.label).toFixed(6) : c.label))
  assert.equal(q.choices.length, 4, `${name} L${lv}: ${q.choices.map((c) => c.label)} ${q.text}`)
  assert.equal(new Set(vals).size, 4, `${name} L${lv}: same value twice ${q.choices.map((c) => c.label)} ${q.text}`)
  assert.equal(q.choices.filter((c) => c.ok).length, 1)
  assert.ok(q.choices.every((c) => c.ok || c.why) && !/NaN|undefined|Infinity/.test(q.text + q.choices.map((c) => c.label)), `${name} L${lv}: ${q.text} ${q.choices.map((c) => c.label)}`)
}
// adaptive rule
const { adapt } = await import('../src/content/adapt.js')
let st = { level: 1, hist: [] }
for (let i = 0; i < 4; i++) st = adapt(st.level, st.hist, true, 5000)
assert.equal(st.level, 2, 'four quick right answers step up')
st = adapt(st.level, st.hist, false); st = adapt(st.level, st.hist, false)
assert.equal(st.level, 1, 'two misses step down')
st = { level: 1, hist: [] }
for (let i = 0; i < 4; i++) st = adapt(st.level, st.hist, true, 60000)
assert.equal(st.level, 1, 'slow right answers do not step up')
console.log('Levels and adaptive rule OK')

// every lesson topic exists, and paragraph items parse into lines + order
const { LESSON_TOPICS } = await import('../src/content/plan.js')
LESSON_TOPICS.forEach((k) => assert.ok(TOPICS[k], `lesson topic ${k} has practice`))
const { verbal: RV } = await import('../src/content/ref/verbal.js')
for (const t of RV.filter((x) => /Paragraph organization|Pag-aayos/.test(x[0]))) {
  const parts = [...t[1].matchAll(/\((\d)\)\s*([^()]+?)(?=\s*\(\d\)|$)/g)].map((m) => m[2].trim())
  const order = t[2].split(/[–-]/).map((d) => +d - 1)
  assert.equal(parts.length, order.length, `paragraph parse: ${t[1]}`)
  assert.deepEqual([...order].sort(), parts.map((_, i) => i), `paragraph order: ${t[2]}`)
}
console.log('Lessons data OK')

// "Why?" replays: every choice on a ruler or jumps question must read as a number.
import { num } from '../src/content/util.js'
assert.equal(num('₱1,250.50'), 1250.5); assert.equal(num('3 1/3 hours'), 10 / 3); assert.equal(num('5/12'), 5 / 12)
for (const [name, t] of Object.entries(TOPICS)) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = t.gen(lv)
  if (['ruler', 'jumps'].includes(q.show?.kind)) for (const c of q.choices) assert.ok(Number.isFinite(num(c.label)), `${name}: why replay can't read "${c.label}"`)
}
console.log('Why replays OK')

// Readiness, streaks and badges
import { readiness, bestStreak, earned } from '../src/content/progress.js'
const empty = { tries: {}, levels: {}, mocks: [], days: [] }
assert.equal(readiness(empty).v, 0)
const full = { tries: Object.fromEntries(Object.keys(TOPICS).map((k) => [k, { right: 40, tried: 40 }])), levels: Object.fromEntries(Object.keys(TOPICS).map((k) => [k, 3])), mocks: [], days: [] }
assert.ok(Math.abs(readiness(full).v - 1) < 1e-9 && Math.abs(readiness(full, 'sub').v - 1) < 1e-9, 'perfect learner is 100% ready')
assert.equal(readiness({ ...full, mocks: [{ type: 'pro', score: 0.5 }] }).v, 0.75)
assert.equal(bestStreak(['2026-01-30', '2026-01-31', '2026-02-01', '2026-02-05']), 3)
assert.equal(bestStreak([]), 0)
assert.deepEqual(earned(empty), [])
console.log('Readiness and badges OK')
