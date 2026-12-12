import { SECTIONS, TOPICS, topicsOf } from '../content/questions.js'
import { useStore } from '../store.js'
import { Icon, Bar } from '../ui.jsx'
import { LESSONS } from '../lessons/index.js'

const score = (tries, keys) => {
  const t = keys.reduce((a, k) => ({ r: a.r + (tries[k]?.right || 0), n: a.n + (tries[k]?.tried || 0) }), { r: 0, n: 0 })
  return t.n ? t.r / t.n : 0
}

export default function Learn({ q }) {
  const s = useStore()
  const sec = SECTIONS[q.sec] && q.sec
  if (!sec)
    return (
      <>
        <h1>Pick a section</h1>
        <p className="sub">One idea at a time. Short and visual.</p>
        <div className="stack">
          {Object.entries(SECTIONS).map(([k, v]) => (
            <a key={k} className="card item" href={`#/learn?sec=${k}`} style={{ '--c': v.color }}>
              <span className="ic"><Icon n={v.icon} /></span>
              <span className="grow"><b>{v.name}</b><small>{v.blurb}</small><Bar v={score(s.tries, topicsOf(k))} c={v.color} /></span>
              <Icon n="next" />
            </a>
          ))}
          <a className="card item" href="#/agencies" style={{ '--c': 'var(--s-gen)' }}>
            <span className="ic"><Icon n="book" /></span>
            <span className="grow"><b>Agency logos and government map</b><small>Flip cards, a match game and the branches of government</small></span>
            <Icon n="next" />
          </a>
        </div>
      </>
    )
  const v = SECTIONS[sec]
  return (
    <>
      <a href="#/learn" className="btn" style={{ marginBottom: 12 }}><Icon n="back" />All sections</a>
      <h1>{v.name}</h1>
      <p className="sub">Each set uses new numbers and wording, so you learn the idea, not the answer.</p>
      <div className="stack">
        {sec === 'general' && <a className="btn main" href="#/agencies"><Icon n="book" />Agency logos, match game and branches map</a>}
        {topicsOf(sec).map((k) => {
          const t = TOPICS[k], tr = s.tries[k]
          return (
            <div key={k} className="card" style={{ '--c': v.color }}>
              <b>{t.name}</b>
              <small style={{ display: 'block', color: 'var(--soft)' }}>{tr ? `${tr.right} right of ${tr.tried} tried · Level ${s.levels?.[k] || 1} of 3` : 'Not tried yet · starts at Level 1'}</small>
              <div className="row" style={{ marginTop: 10 }}>
                {LESSONS[k] && <a className="btn grow" href={`#/lesson?topic=${k}`}><Icon n="play" />Animated lesson</a>}
                <a className="btn main grow" href={`#/practice?topic=${k}&n=6`}>Practice 6</a>
              </div>
            </div>
          )
        })}
        <a className="btn" href={`#/practice?mix=${sec}&n=10&timed=1`}><Icon n="timer" />Timed mixed set: 10 items, 1 minute each</a>
      </div>
    </>
  )
}
