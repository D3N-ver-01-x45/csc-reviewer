import { useEffect, useMemo, useRef, useState } from 'react'
import { SECTIONS } from '../content/questions.js'
import { MOCKS, PASS_MARK, buildExam, scoreExam } from '../content/exam.js'
import { useStore, update, recordAnswer, getState } from '../store.js'
import { Icon, Bar, Ring, Question, SecChip } from '../ui.jsx'

const PASSES = [['Pass 1', 'Easy ones'], ['Pass 2', 'Flagged'], ['Pass 3', 'Blanks']]

export default function Mock({ q }) {
  const s = useStore()
  const exam = s.run // the exam in progress lives in the store, so it survives a reload
  const setExam = (e) => update(() => ({ run: e }))
  if (!exam) return <Start mocks={s.mocks} onStart={(type) => {
    const m = MOCKS[type]
    setExam({ type, items: buildExam(type, s.levels), answers: {}, flagged: [], pass: 0, queue: [...Array(m.items).keys()], pos: 0, left: m.mins * 60, bite: q.bite })
  }} />
  if (exam.pass > 2) return <Result exam={exam} onAgain={() => setExam(null)} />
  return <Run exam={exam} setExam={setExam} />
}

function Start({ mocks, onStart }) {
  return (
    <>
      <h1>Timed mock exam</h1>
      <p className="sub">Like the real test: one clock for the whole exam, and you need 80% to pass. Close the app any time; your exam waits here, paused.</p>
      <div className="stack">
        {Object.entries(MOCKS).map(([k, m]) => (
          <button key={k} className="card item" style={{ cursor: 'pointer', '--c': 'var(--teal)' }} onClick={() => onStart(k)}>
            <span className="ic"><Icon n="timer" /></span>
            <span className="grow"><b>{m.name}</b><small>{m.blurb} · {Object.keys(m.weights).map((x) => SECTIONS[x].name).join(', ')}</small></span>
            <Icon n="next" />
          </button>
        ))}
      </div>
      <div className="card mint stack" style={{ marginTop: 16 }}>
        <b>How the 3 passes work</b>
        <span><b>Pass 1:</b> answer the easy ones. Stuck? Flag it and move on.</span>
        <span><b>Pass 2:</b> come back to the ones you flagged.</span>
        <span><b>Pass 3:</b> fill every blank with your best guess. A blank is always wrong.</span>
        <small style={{ color: 'var(--soft)' }}>The small ring is a 1-minute pace guide per item. The big clock is the real limit. Item counts and times follow the CSC format. The section mix is an estimate, so check the latest CSC announcement.</small>
      </div>
      {mocks.length > 0 && (
        <>
          <h2>Past mocks</h2>
          <div className="stack">
            {mocks.slice(0, 5).map((m) => (
              <div key={m.at} className="card row" style={{ justifyContent: 'space-between' }}>
                <span>{new Date(m.at).toLocaleDateString()} · {MOCKS[m.type]?.name || `${m.n} items`}</span>
                <b style={{ color: m.score >= PASS_MARK ? 'var(--ok)' : 'var(--bad)' }}>{(m.score * 100).toFixed(1)}%</b>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

const hms = (t) => `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`

function Run({ exam: saved, setExam: save }) {
  // the clock ticks locally and is written to the store on every move and every 10 s
  const [left, setLeft] = useState(saved.left)
  const leftRef = useRef(left)
  leftRef.current = left
  const exam = { ...saved, left }
  const setExam = (e) => save({ ...e, left: leftRef.current })
  useEffect(() => {
    const h = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000)
    const keep = setInterval(() => save({ ...getState().run, left: leftRef.current }), 10000)
    const away = () => getState().run && save({ ...getState().run, left: leftRef.current })
    addEventListener('pagehide', away)
    document.addEventListener('visibilitychange', away)
    return () => { clearInterval(h); clearInterval(keep); removeEventListener('pagehide', away); document.removeEventListener('visibilitychange', away); away() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (left === 0) save({ ...getState().run, left: 0, pass: 3 }) }, [left]) // eslint-disable-line react-hooks/exhaustive-deps
  const { items, answers, flagged, pass, queue, pos } = exam
  const idx = queue[pos]
  const q = items[idx]
  const total = MOCKS[exam.type].mins * 60

  // Move to the next item in this pass, or build the next pass's queue.
  const advance = (patch = {}) => {
    const e = { ...exam, ...patch }
    if (e.pos + 1 < e.queue.length) return setExam({ ...e, pos: e.pos + 1 })
    let p = e.pass + 1, nq = []
    while (p <= 2) {
      nq = p === 1 ? e.flagged.filter((i) => e.answers[i] == null) : items.map((_, i) => i).filter((i) => e.answers[i] == null)
      if (nq.length) break
      p++
    }
    setExam({ ...e, pass: p, queue: nq, pos: 0 })
  }
  const answer = (c) => setExam({ ...exam, answers: { ...answers, [idx]: c } })
  const flag = () => advance({ flagged: flagged.includes(idx) ? flagged : [...flagged, idx] })
  const timeUp = () => (answers[idx] != null || pass === 2 ? advance() : flag())

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span><small style={{ color: 'var(--soft)' }}>{MOCKS[exam.type].name} mock</small><br /><b>Item {idx + 1} of {items.length}</b></span>
        <span className="chip" style={left < 600 ? { background: 'var(--warn)', color: '#fff' } : undefined} role="timer" aria-label="Time left for the whole exam"><Icon n="timer" />{hms(left)} left</span>
      </div>
      <Bar v={left / total} c={left < 600 ? 'var(--warn)' : undefined} />
      <div className="passes">{PASSES.map(([a, b], i) => <span key={a} className={i === pass ? 'now' : ''}>{a}<small>{b}</small></span>)}</div>
      <div className="row" style={{ gap: 14 }}>
        <Ring id={`${pass}-${idx}`} secs={60} onEnd={timeUp} />
        <span style={{ flex: 1 }}><b>1 minute per item</b><br /><small style={{ color: 'var(--soft)' }}>{pass === 0 ? 'When the ring runs out, it gets flagged and you move on.' : pass === 1 ? 'Second look. Answer it or leave it for Pass 3.' : 'Last pass. Pick your best guess.'}</small></span>
      </div>
      <div style={{ marginTop: 12 }}><SecChip section={q.section} /></div>
      <Question q={q} picked={answers[idx]} onPick={answer} reveal={false} />
      <div className="grid-items" aria-label="Item map">
        {items.map((_, i) => (
          <button key={i} tabIndex={-1} aria-hidden="true" className={`${answers[i] != null ? 'ans' : flagged.includes(i) ? 'flag' : ''} ${i === idx ? 'cur' : ''}`}
            onClick={() => queue.includes(i) && setExam({ ...exam, pos: queue.indexOf(i) })}>{i + 1}</button>
        ))}
      </div>
      <div className="row">
        {pass < 2 && <button className="btn grow" onClick={pass === 0 ? flag : () => advance()}><Icon n="flag" />{pass === 0 ? 'Flag for later' : 'Leave for Pass 3'}</button>}
        <button className="btn main grow" onClick={() => advance()} disabled={answers[idx] == null && pass === 0}>Next<Icon n="next" /></button>
      </div>
      <div className="row" style={{ marginTop: 16 }}>
        <a className="btn" href="#/today">Pause and leave</a>
        <button className="btn" onClick={() => confirm('End the exam now? Blanks count as wrong.') && setExam({ ...exam, pass: 3 })}>End exam</button>
      </div>
    </>
  )
}

function Result({ exam, onAgain }) {
  const { items, answers, bite } = exam
  const weights = MOCKS[exam.type].weights
  const { by, score } = useMemo(() => scoreExam(items, answers, weights), [items, answers, weights])
  useEffect(() => {
    if (exam.saved) return // save once, even if the result page is reloaded
    items.forEach((q, i) => answers[i] != null && recordAnswer(q, q.choices[answers[i]]))
    update((s) => ({ run: { ...s.run, saved: true }, mocks: [{ at: Date.now(), score, n: items.length, type: exam.type }, ...s.mocks].slice(0, 20), done: bite ? { ...s.done, [bite]: true } : s.done }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const passed = score >= PASS_MARK
  const C = 2 * Math.PI * 52
  const wrong = items.filter((q, i) => answers[i] != null && !q.choices[answers[i]].ok).length
  const blank = items.length - Object.keys(answers).length
  const weakest = Object.entries(by).sort((a, b) => a[1].right / a[1].n - b[1].right / b[1].n)[0][0]
  return (
    <>
      <h1>{MOCKS[exam.type].name} results</h1>
      {exam.left === 0 && <p className="sub">Time ran out. Blanks count as wrong.</p>}
      <div className="card mint row" style={{ gap: 18 }}>
        <div className="ring" style={{ width: 124, height: 124 }}>
          <svg viewBox="0 0 124 124" width="124" height="124">
            <circle cx="62" cy="62" r="52" fill="none" stroke="var(--mint)" strokeWidth="12" />
            <circle cx="62" cy="62" r="52" fill="none" stroke={passed ? 'var(--ok)' : 'var(--bad)'} strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - score)} />
          </svg>
          <b>{(score * 100).toFixed(1)}%<small>weighted</small></b>
        </div>
        <span style={{ flex: 1 }}>
          <span className="chip" style={{ background: passed ? 'var(--ok)' : 'var(--bad)', color: '#fff' }}><Icon n={passed ? 'check' : 'x'} />{passed ? 'Passed' : 'Not yet'}</span>
          <p style={{ margin: '8px 0 0' }}>80% needed to pass.<br /><b>{SECTIONS[weakest].name} needs the most work.</b></p>
        </span>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <b>By section</b>
        {Object.entries(by).map(([k, b]) => (
          <div key={k} style={{ marginTop: 12 }}>
            <div className="row" style={{ justifyContent: 'space-between', fontSize: 15 }}>
              <span>{SECTIONS[k].name}</span>
              <span><small style={{ color: 'var(--soft)' }}>weight {Math.round(weights[k] * 100)}% · {b.right}/{b.n}</small> <b>{Math.round((b.right / b.n) * 100)}%</b></span>
            </div>
            <Bar v={b.right / b.n} c={SECTIONS[k].color} />
          </div>
        ))}
      </div>
      <p className="sub" style={{ marginTop: 10, fontSize: 14 }}>{wrong} wrong and {blank} blank. The section mix is an estimate; check the latest CSC announcement.</p>
      <div className="row">
        <button className="btn grow" onClick={onAgain}>New mock</button>
        <a className="btn main grow" href="#/mistakes"><Icon n="list" />Review {wrong} mistakes</a>
      </div>
    </>
  )
}
