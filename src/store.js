// All progress lives in localStorage under one key.
import { useEffect, useState } from 'react'
import { adapt } from './content/adapt.js'

const KEY = 'cscrev.v1'
const blank = () => ({ theme: null, planStart: null, done: {}, days: [], tries: {}, mistakes: [], mocks: [], levels: {}, hist: {}, run: null })
let state = blank()
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) } } catch { /* first visit or blocked storage */ }
const subs = new Set()

export const getState = () => state
export function update(fn) {
  state = { ...state, ...fn(state) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: progress lasts for this visit only */ }
  subs.forEach((f) => f(state))
}
export function useStore() {
  const [s, set] = useState(state)
  useEffect(() => { subs.add(set); return () => subs.delete(set) }, [])
  return s
}

export const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time

// Count right/tried per topic, keep wrong answers in the mistake list (newest first),
// and move the topic's level up or down. ms = time taken; leave it out when unknown.
// Returns +1 (level up), -1 (level down) or 0.
export function recordAnswer(q, choice, ms) {
  const a = adapt(state.levels[q.topic] || 1, state.hist[q.topic] || [], !!choice.ok, ms)
  update((s) => {
    const t = s.tries[q.topic] || { right: 0, tried: 0 }
    const tries = { ...s.tries, [q.topic]: { right: t.right + (choice.ok ? 1 : 0), tried: t.tried + 1 } }
    let mistakes = s.mistakes, fixed = s.fixed || 0
    if (!choice.ok) {
      const old = mistakes.find((m) => m.q.text === q.text)
      const entry = { q, picked: choice.label, why: choice.why, at: Date.now(), count: (old?.count || 0) + 1 }
      mistakes = [entry, ...mistakes.filter((m) => m !== old)].slice(0, 60)
    } else {
      if (mistakes.some((m) => m.q.text === q.text)) fixed++
      mistakes = mistakes.filter((m) => m.q.text !== q.text) // answered right on retry: clear it
    }
    return { tries, mistakes, fixed, days: s.days.includes(today()) ? s.days : [...s.days, today()],
      levels: { ...s.levels, [q.topic]: a.level }, hist: { ...s.hist, [q.topic]: a.hist } }
  })
  return a.change
}

export function streak(days) {
  const set = new Set(days)
  let n = 0
  const d = new Date()
  if (!set.has(today())) d.setDate(d.getDate() - 1) // today not started yet: count up to yesterday
  while (set.has(d.toLocaleDateString('en-CA'))) { n++; d.setDate(d.getDate() - 1) }
  return n
}

export const go = (h) => { location.hash = h }
