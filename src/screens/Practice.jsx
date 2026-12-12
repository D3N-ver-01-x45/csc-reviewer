import { useEffect, useRef, useState } from 'react'
import { genFor, genSection, TOPICS, SECTIONS } from '../content/questions.js'
import { pick, shuffle } from '../content/util.js'
import { recordAnswer, update, getState } from '../store.js'
import { Question, Feedback, SecChip, Bar, Icon, Ring } from '../ui.jsx'
import { LESSONS } from '../lessons/index.js'
import { FocusBar, cheer } from '../focus.jsx'

// A short set of questions. ?topic=percent | ?mix=verbal | ?mix=all | ?retry=1 (mistake list), &n=6 &timed=1 &bite=id
function nextQ(q) {
  if (q.retry) {
    const m = getState().mistakes
    if (!m.length) return null
    const x = m[Math.min(+q.retry - 1, m.length - 1)].q
    return { ...x, choices: shuffle(x.choices) }
  }
  const lv = getState().levels
  if (q.topic && TOPICS[q.topic]) return genFor(q.topic, lv)
  if (q.mix && SECTIONS[q.mix]) return genSection(q.mix, lv)
  return genSection(pick(Object.keys(SECTIONS)), lv)
}
export const lessonHref = (r) => `#/lesson?topic=workrate&a=${r.a}&b=${r.b}&k=${r.k}`

export default function Practice({ q }) {
  const n = q.retry ? 1 : Math.max(1, Math.min(30, +q.n || 6))
  const [k, setK] = useState(0)
  const [cur, setCur] = useState(() => nextQ(q))
  const [picked, setPicked] = useState(null) // index, or -1 when time ran out
  const [right, setRight] = useState(0)
  const [over, setOver] = useState(false)
  const [change, setChange] = useState(0) // +1 / -1 when this answer moved the topic's level
  const shownAt = useRef(performance.now())
  useEffect(() => { shownAt.current = performance.now() }, [cur])

  if (!cur) return <p className="sub">Nothing to practice here yet.</p>
  const choose = (i) => {
    if (picked != null) return
    setPicked(i)
    setChange(recordAnswer(cur, cur.choices[i], performance.now() - shownAt.current))
    if (cur.choices[i].ok) { setRight(right + 1); cheer() }
  }
  const advance = () => {
    if (k + 1 >= n) {
      setOver(true)
      if (q.bite) update((s) => ({ done: { ...s.done, [q.bite]: true } }))
      return
    }
    setK(k + 1); setCur(nextQ(q)); setPicked(null)
  }

  if (over)
    return (
      <div className="stack">
        <h1>Set done!</h1>
        <div className="card mint">
          <p style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{right} right out of {n}</p>
          <Bar v={right / n} />
          <p className="sub" style={{ marginTop: 10 }}>{right === n ? 'Every one right. Nice work.' : 'Missed ones are waiting in your Mistake list.'}</p>
        </div>
        <div className="row">
          <a className="btn grow" href={q.retry ? '#/mistakes' : '#/today'}>{q.retry ? 'Back to mistakes' : 'Back to Today'}</a>
          {!q.retry && <button className="btn main grow" onClick={() => { setK(0); setRight(0); setOver(false); setPicked(null); setCur(nextQ(q)) }}>Another set</button>}
        </div>
      </div>
    )

  return (
    <>
      <div className="prog"><Bar v={(k + (picked != null)) / n} /><span>{k + 1} / {n}</span></div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <SecChip section={cur.section}>{TOPICS[cur.topic]?.name}</SecChip>
        {q.timed && picked == null && <Ring id={cur.id} secs={60} onEnd={() => { setPicked(-1); setChange(recordAnswer(cur, { ok: false, label: '(time ran out)', why: 'Time ran out before an answer.' })) }} />}
      </div>
      <LevelNote cur={cur} change={picked != null ? change : 0} />
      <Question q={cur} picked={picked === -1 ? null : picked} onPick={choose} />
      {picked === -1 && (
        <div className="fb no"><b><Icon n="timer" />Time's up</b><p>{cur.explain} In the real exam, flag it and move on.</p>
          <div className="row"><button className="btn main grow" onClick={advance}>Next<Icon n="next" /></button></div></div>
      )}
      {picked != null && picked >= 0 && (
        <Feedback q={cur} picked={picked}>
          {cur.replay ? <a className="btn grow" href={lessonHref(cur.replay)}><Icon n="replay" />Watch it solved</a> : LESSONS[cur.topic] && <a className="btn grow" href={`#/lesson?topic=${cur.topic}`}><Icon n="play" />See the lesson</a>}
          <button className="btn main grow" onClick={advance}>{k + 1 >= n ? 'Finish' : 'Next'}<Icon n="next" /></button>
        </Feedback>
      )}
      <FocusBar />
    </>
  )
}

const LEVEL_NAMES = ['', 'Level 1: warm-up', 'Level 2: tricky choices', 'Level 3: exam-hard']
function LevelNote({ cur, change }) {
  if (change > 0) return <p className="chip" style={{ background: 'var(--teal)', color: 'var(--tealink)', margin: '10px 0 0' }}><Icon n="flame" />Too easy for you! Next ones step up to {LEVEL_NAMES[cur.level + 1]}.</p>
  if (change < 0) return <p className="chip" style={{ margin: '10px 0 0' }}>Stepping back to {LEVEL_NAMES[cur.level - 1]} to rebuild.</p>
  return <p className="sub" style={{ margin: '10px 0 0', fontSize: 14 }}>{LEVEL_NAMES[cur.level || 1]}</p>
}
