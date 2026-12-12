// Readiness meter, best streak and badges, all worked out from saved progress.
import { MOCKS, PASS_MARK } from './exam.js'
import { topicsOf } from './questions.js'

// Per section: accuracy x how much you've practiced (full credit at 30 answers) x level reached.
// Overall: sections weighted like the target exam; a recent full or quick mock counts for half.
export function readiness(s, target = 'pro') {
  const w = MOCKS[target].weights
  const secs = Object.fromEntries(Object.keys(w).map((sec) => {
    const ks = topicsOf(sec), t = ks.reduce((a, k) => ({ r: a.r + (s.tries[k]?.right || 0), n: a.n + (s.tries[k]?.tried || 0) }), { r: 0, n: 0 })
    const tried = ks.filter((k) => s.tries[k]?.tried)
    const lvl = tried.length ? tried.reduce((a, k) => a + (s.levels[k] || 1), 0) / tried.length : 1
    const acc = t.n ? t.r / t.n : 0
    return [sec, { acc, n: t.n, v: acc * Math.min(1, t.n / 30) * (0.85 + 0.075 * (lvl - 1)) }]
  }))
  const practice = Object.entries(w).reduce((a, [k, x]) => a + x * secs[k].v, 0)
  const mock = s.mocks.find((m) => m.type === target || m.type === 'quick')
  const v = mock ? 0.5 * practice + 0.5 * mock.score : practice
  const weakest = Object.keys(w).sort((a, b) => secs[a].v - secs[b].v)[0]
  return { v, secs, weakest, pass: PASS_MARK }
}

const day = (d) => d.toLocaleDateString('en-CA')
export function bestStreak(days) {
  const set = new Set(days)
  let best = 0
  for (const x of set) {
    const d = new Date(x + 'T12:00')
    d.setDate(d.getDate() - 1)
    if (set.has(day(d))) continue // not the start of a run
    let n = 0
    const e = new Date(x + 'T12:00')
    while (set.has(day(e))) { n++; e.setDate(e.getDate() + 1) }
    best = Math.max(best, n)
  }
  return best
}

const total = (s, f) => Object.values(s.tries).reduce((a, t) => a + t[f], 0)
const lv = (s, n) => Object.values(s.levels).filter((x) => x >= n).length
export const BADGES = [
  ['first', 'First step', 'Answer your first question', (s) => total(s, 'tried') >= 1],
  ['ten', 'Ten right', 'Get 10 answers right', (s) => total(s, 'right') >= 10],
  ['hundred', 'Hundred club', 'Get 100 answers right', (s) => total(s, 'right') >= 100],
  ['s3', '3-day streak', 'Study 3 days in a row', (s) => bestStreak(s.days) >= 3],
  ['s7', 'Week streak', 'Study 7 days in a row', (s) => bestStreak(s.days) >= 7],
  ['s14', 'Two-week streak', 'Study 14 days in a row', (s) => bestStreak(s.days) >= 14],
  ['up', 'Level up', 'Reach Level 2 in any topic', (s) => lv(s, 2) >= 1],
  ['hard', 'Exam-hard', 'Reach Level 3 in any topic', (s) => lv(s, 3) >= 1],
  ['master', 'Master of five', 'Reach Level 3 in 5 topics', (s) => lv(s, 3) >= 5],
  ['all', 'All-rounder', 'Try every section', (s) => ['verbal', 'numerical', 'analytical', 'clerical', 'general'].every((sec) => topicsOf(sec).some((k) => s.tries[k]?.tried))],
  ['fixer', 'Mistake fixer', 'Clear 10 questions from your Mistake list', (s) => (s.fixed || 0) >= 10],
  ['mock', 'Test run', 'Finish a mock exam', (s) => s.mocks.length >= 1],
  ['full', 'Full distance', 'Finish a full Professional or Sub-Professional mock', (s) => s.mocks.some((m) => m.type === 'pro' || m.type === 'sub')],
  ['pass', 'Passing mark', 'Score 80% or more in a mock', (s) => s.mocks.some((m) => m.score >= PASS_MARK)],
].map(([id, name, how, test]) => ({ id, name, how, test }))
export const earned = (s) => BADGES.filter((b) => b.test(s)).map((b) => b.id)
