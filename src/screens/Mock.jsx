import { useEffect, useMemo, useState } from 'react'
import { SECTIONS } from '../content/questions.js'
import { WEIGHTS, PASS_MARK, buildExam, scoreExam } from '../content/exam.js'
import { useStore, update, recordAnswer } from '../store.js'
import { Icon, Bar, Ring, Question, SecChip } from '../ui.jsx'

const PASSES = [['Pass 1', 'Easy ones'], ['Pass 2', 'Flagged'], ['Pass 3', 'Blanks']]

export default function Mock({ q }) {
  const s = useStore()
  const [exam, setExam] = useState(null)
  if (!exam) return <Start mocks={s.mocks} onStart={(n) => setExam({ items: buildExam(n, s.levels), answers: {}, flagged: [], pass: 0, queue: [...Array(n).keys()], pos: 0 })} />
  if (exam.pass > 2) return <Result exam={exam} bite={q.bite} onAgain={() => setExam(null)} />
  return <Run exam={exam} setExam={setExam} />
}

function Start({ mocks, onStart }) {
  return (
    <>
      <h1>Timed mock exam</h1>
      <p className="sub">Like the real test: 1 minute per item, and you need 80% to pass.</p>
      <div className="card mint stack">
        <b>How the 3 passes work</b>
        <span><b>Pass 1:</b> answer the easy ones. Stuck? Flag it and move on.</span>
        <span><b>Pass 2:</b> come back to the ones you flagged.</span>
        <span><b>Pass 3:</b> fill every blank with your best guess. A blank is always wrong.</span>
        <small style={{ color: 'var(--soft)' }}>Weights: Verbal 30%, Analytical 35%, Numerical 30%, General Info 5%. Sample weights only; check the latest CSC notice.</small>
      </div>
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn grow" onClick={() => onStart(20)}>Short: 20 items</button>
        <button className="btn main grow" onClick={() => onStart(50)}>Full: 50 items</button>
      </div>
      {mocks.length > 0 && (
        <>
          <h2>Past mocks</h2>
          <div className="stack">
            {mocks.slice(0, 5).map((m) => (
              <div key={m.at} className="card row" style={{ justifyContent: 'space-between' }}>
                <span>{new Date(m.at).toLocaleDateString()} · {m.n} items</span>
                <b style={{ color: m.score >= PASS_MARK ? 'var(--ok)' : 'var(--bad)' }}>{(m.score * 100).toFixed(1)}%</b>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

function Run({ exam, setExam }) {
  const { items, answers, flagged, pass, queue, pos } = exam
  const idx = queue[pos]
  const q = items[idx]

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
        <span><small style={{ color: 'var(--soft)' }}>Mock exam</small><br /><b>Item {idx + 1} of {items.length}</b></span>
        <span className="chip">{PASSES[pass][0]} of 3</span>
      </div>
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
      <button className="btn" style={{ marginTop: 16 }} onClick={() => confirm('End the exam now? Blanks count as wrong.') && setExam({ ...exam, pass: 3 })}>End exam</button>
    </>
  )
}

function Result({ exam, bite, onAgain }) {
  const { items, answers } = exam
  const { by, score } = useMemo(() => scoreExam(items, answers), [items, answers])
  useEffect(() => {
    // save once, when the result first shows
    items.forEach((q, i) => answers[i] != null && recordAnswer(q, q.choices[answers[i]]))
    update((s) => ({ mocks: [{ at: Date.now(), score, n: items.length }, ...s.mocks].slice(0, 20), done: bite ? { ...s.done, [bite]: true } : s.done }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const passed = score >= PASS_MARK
  const C = 2 * Math.PI * 52
  const wrong = items.filter((q, i) => answers[i] != null && !q.choices[answers[i]].ok).length
  const blank = items.length - Object.keys(answers).length
  const weakest = Object.entries(by).sort((a, b) => a[1].right / a[1].n - b[1].right / b[1].n)[0][0]
  return (
    <>
      <h1>Mock exam results</h1>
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
              <span><small style={{ color: 'var(--soft)' }}>weight {WEIGHTS[k] * 100}% · {b.right}/{b.n}</small> <b>{Math.round((b.right / b.n) * 100)}%</b></span>
            </div>
            <Bar v={b.right / b.n} c={SECTIONS[k].color} />
          </div>
        ))}
      </div>
      <p className="sub" style={{ marginTop: 10, fontSize: 14 }}>{wrong} wrong and {blank} blank. Sample weights only; check the latest CSC notice.</p>
      <div className="row">
        <button className="btn grow" onClick={onAgain}>New mock</button>
        <a className="btn main grow" href="#/mistakes"><Icon n="list" />Review {wrong} mistakes</a>
      </div>
    </>
  )
}
