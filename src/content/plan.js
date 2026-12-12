// The 4-week plan: about 15 minutes a day, split into short bites.
import { TOPICS, SECTIONS } from './questions.js'

export const WEEKS = [
  { name: 'Foundation', blurb: 'One idea at a time, slow and visual.' },
  { name: 'Skills', blurb: 'More questions per idea, mixed sections.' },
  { name: 'Speed', blurb: 'Timed sets: 1 minute per item.' },
  { name: 'Polish', blurb: 'Fix your mistakes, then full mock exams.' },
]
const ORDER = ['workrate', 'series', 'context', 'compare', 'facts', 'percent', 'analogy', 'agreement', 'filing', 'fraction', 'spelling', 'reading', 'logic', 'civics', 'completion', 'data', 'errors', 'symbolic', 'meaning', 'paragraph']
const SECS = Object.keys(SECTIONS)

export function dayIndex(planStart, now = new Date()) {
  if (!planStart) return 0
  const a = new Date(planStart + 'T00:00:00'), b = new Date(now.toLocaleDateString('en-CA') + 'T00:00:00')
  return Math.max(0, Math.min(27, Math.round((b - a) / 864e5)))
}

const practice = (topic, n, mins) => ({ kind: 'practice', topic, section: TOPICS[topic].section, n, mins, label: TOPICS[topic].name })
const mixed = (mix, n, mins, timed) => {
  const name = mix === 'all' ? 'all sections' : SECTIONS[mix].name
  return { kind: 'practice', mix, section: mix === 'all' ? 'general' : mix, n, mins, timed, label: timed ? `Timed set: ${name}` : `Mixed ${name}` }
}
const review = { kind: 'mistakes', section: 'general', mins: 5, label: 'Replay your mistakes' }

export function biteList(d) {
  const w = Math.floor(d / 7), t = (k) => ORDER[(d + k) % ORDER.length], sec = SECS[d % SECS.length]
  let bites
  if (w === 0) bites = [TOPICS[t(0)].lesson ? { kind: 'lesson', topic: t(0), section: 'numerical', mins: 5, label: 'Lesson: two people, one job' } : practice(t(0), 6, 5), practice(t(3), 6, 5), practice(t(6), 6, 5)]
  else if (w === 1) bites = [practice(t(0), 8, 6), mixed(sec, 8, 6), review]
  else if (w === 2) bites = [mixed(sec, 10, 10, true), review]
  else bites = d % 7 === 6 ? [{ kind: 'mock', section: 'general', mins: 30, label: 'Full mock exam' }] : [mixed('all', 12, 12, true), review]
  return bites.map((b, i) => ({ ...b, id: `d${d}-${i}` }))
}
