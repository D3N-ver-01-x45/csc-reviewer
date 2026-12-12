import { useEffect } from 'react'
import { WEEKS, biteList, dayIndex } from '../content/plan.js'
import { SECTIONS } from '../content/questions.js'
import { useStore, update, today, streak } from '../store.js'
import { Icon, Bar } from '../ui.jsx'
import { ReadyCard } from './Progress.jsx'

const href = (b) => {
  if (b.kind === 'lesson') return `#/lesson?topic=${b.topic}&bite=${b.id}`
  if (b.kind === 'mistakes') return `#/mistakes?bite=${b.id}`
  if (b.kind === 'mock') return `#/mock?bite=${b.id}`
  return `#/practice?${b.topic ? `topic=${b.topic}` : `mix=${b.mix}`}&n=${b.n}${b.timed ? '&timed=1' : ''}&bite=${b.id}`
}

export default function Today() {
  const s = useStore()
  useEffect(() => { if (!s.planStart) update(() => ({ planStart: today() })) }, [s.planStart])
  const d = dayIndex(s.planStart), w = Math.floor(d / 7)
  const bites = biteList(d)
  const done = bites.filter((b) => s.done[b.id]).length
  const mins = bites.reduce((a, b) => a + b.mins, 0)
  const st = streak(s.days)
  return (
    <>
      <h1>Good day, reviewer!</h1>
      <p className="sub">Day {d + 1} of 28. About {mins} minutes today.</p>
      <div className="card mint">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <b style={{ fontSize: 22 }}>Week {w + 1} of 4</b>
          {st > 0 && <span className="chip" style={{ color: 'var(--warn)' }}><Icon n="flame" />{st}-day streak</span>}
        </div>
        <p className="sub" style={{ margin: '2px 0 10px' }}>{WEEKS[w].blurb}</p>
        <Bar v={done / bites.length} />
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 6, fontSize: 14 }}>
          <span>{done} of {bites.length} bites done today</span><b style={{ color: 'var(--teal)' }}>{Math.round((done / bites.length) * 100)}%</b>
        </div>
        <div className="weeks">
          {WEEKS.map((x, i) => <span key={i} className={i < w ? 'past' : i === w ? 'now' : ''}>Wk {i + 1}<small>{x.name}</small></span>)}
        </div>
      </div>
      <div style={{ marginTop: 12 }}><ReadyCard /></div>
      <h2>Today's bites</h2>
      <div className="stack">
        {bites.map((b) => (
          <a key={b.id} href={href(b)} className="card item bite" style={{ '--c': SECTIONS[b.section].color }}>
            <span className="grow"><small>{b.kind === 'mock' || b.kind === 'mistakes' || b.mix === 'all' ? 'All sections' : SECTIONS[b.section].name} · {b.mins} min</small><b>{b.label}</b></span>
            <span className={`done-mark ${s.done[b.id] ? '' : 'todo'}`}><Icon n={s.done[b.id] ? 'check' : 'play'} /></span>
          </a>
        ))}
      </div>
      {d >= 27 && <p className="sub" style={{ marginTop: 16 }}>You reached the end of the 4-week plan. Keep taking mock exams, or start the plan again.</p>}
      <button className="btn" style={{ marginTop: 20 }} onClick={() => confirm('Start the 4-week plan again from Day 1? Your scores and mistakes stay.') && update(() => ({ planStart: today(), done: {} }))}>Restart the plan</button>
      <p className="foot">Independent study aid. Not affiliated with or endorsed by the Civil Service Commission.<br />Some questions adapted from <a href="https://github.com/agurokeendavid/csc-reviewer" style={{ color: 'inherit' }}>csc-reviewer by Keen David Aguro</a> (MIT License).</p>
    </>
  )
}
