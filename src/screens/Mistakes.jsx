import { useEffect, useState } from 'react'
import { SECTIONS } from '../content/questions.js'
import { useStore, update } from '../store.js'
import { Icon, SecChip } from '../ui.jsx'
import { lessonHref } from './Practice.jsx'
import { LESSONS } from '../lessons/index.js'
import { Why, whyKind } from '../why.jsx'

export default function Mistakes({ q }) {
  const s = useStore()
  const [f, setF] = useState('all')
  const [open, setOpen] = useState(null)
  useEffect(() => { if (q.bite) update((st) => ({ done: { ...st.done, [q.bite]: true } })) }, [q.bite])
  const list = s.mistakes.map((m, i) => ({ m, i })).filter(({ m }) => f === 'all' || m.q.section === f)
  const count = (sec) => s.mistakes.filter((m) => m.q.section === sec).length
  return (
    <>
      <h1>{s.mistakes.length ? `${s.mistakes.length} to review` : 'No mistakes yet'}</h1>
      <p className="sub">{s.mistakes.length ? 'Tap one to try it again. Answer it right and it leaves the list.' : 'Questions you miss land here, so you can come back to them.'}</p>
      {s.mistakes.length > 0 && (
        <div className="row" style={{ marginBottom: 14 }}>
          <button className="btn" aria-pressed={f === 'all'} onClick={() => setF('all')}>All {s.mistakes.length}</button>
          {Object.keys(SECTIONS).filter(count).map((k) => (
            <button key={k} className="btn" aria-pressed={f === k} onClick={() => setF(k)}>{SECTIONS[k].name} {count(k)}</button>
          ))}
        </div>
      )}
      <div className="stack">
        {list.map(({ m, i }) => (
          <div key={m.q.id + i} className="card bite" style={{ '--c': SECTIONS[m.q.section].color }}>
            <SecChip section={m.q.section} />
            <p style={{ fontWeight: 600, margin: '8px 0 4px', whiteSpace: 'pre-line' }}>{m.q.text.length > 140 ? m.q.text.slice(0, 140) + '…' : m.q.text}</p>
            <small style={{ color: 'var(--soft)' }}>You picked "{m.picked}"{m.count > 1 ? ` · missed ${m.count} times` : ''}</small>
            {open === m.q.text && <Why q={m.q} you={m.picked} note />}
            <div className="row" style={{ marginTop: 10 }}>
              {whyKind(m.q) && open !== m.q.text && <button className="btn grow" onClick={() => setOpen(m.q.text)}><Icon n="play" />Why?</button>}
              {m.q.replay ? <a className="btn grow" href={lessonHref(m.q.replay)}><Icon n="play" />Watch it solved</a> : LESSONS[m.q.topic] && <a className="btn grow" href={`#/lesson?topic=${m.q.topic}`}><Icon n="play" />See the lesson</a>}
              <a className="btn main grow" href={`#/practice?retry=${i + 1}`}><Icon n="replay" />Try again</a>
            </div>
          </div>
        ))}
      </div>
      {s.mistakes.length > 0 && <button className="btn" style={{ marginTop: 16 }} onClick={() => confirm('Clear your whole mistake list?') && update(() => ({ mistakes: [] }))}>Clear list</button>}
    </>
  )
}
