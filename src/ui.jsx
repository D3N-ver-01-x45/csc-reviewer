import { useEffect, useRef, useState } from 'react'
import { SECTIONS } from './content/questions.js'
import { Why, whyKind } from './why.jsx'

const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',
  timer: 'M12 8v5l3 2M9 2h6M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6L6 18',
  play: 'M7 4l13 8-13 8z',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  mute: 'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6',
  focus: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  replay: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  next: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  flame: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z',
  calc: 'M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1',
  nodes: 'M6 6a2 2 0 1 0 0 .1M18 6a2 2 0 1 0 0 .1M12 18a2 2 0 1 0 0 .1M7.5 7.5l3.5 9M16.5 7.5l-3.5 9',
  text: 'M5 5h14M12 5v14M9 19h6',
  clip: 'M9 3h6v3H9zM6 5h12v16H6zM9 13l2 2 4-4',
  bank: 'M3 9l9-5 9 5M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18',
}
export const Icon = ({ n }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>
)
export const SecChip = ({ section, children }) => (
  <span className="chip sec" style={{ '--c': SECTIONS[section]?.color }}>{SECTIONS[section]?.name}{children ? ` · ${children}` : ''}</span>
)
export const Bar = ({ v, c }) => <div className="bar" role="presentation"><i style={{ width: `${Math.round(v * 100)}%`, '--c': c }} /></div>

// One multiple-choice question. reveal=false hides right/wrong (mock exam).
export function Question({ q, picked, onPick, reveal = true }) {
  const done = reveal && picked != null
  return (
    <div>
      {q.img && <img className="qimg" src={q.img} alt="Agency logo" />}
      <p className="qtext">{q.text}</p>
      <div className="stack" role="list">
        {q.choices.map((c, i) => {
          let cls = 'choice'
          if (done && c.ok) cls += ' ok'
          else if (done && i === picked) cls += ' no'
          else if (!reveal && i === picked) cls += ' sel'
          return (
            <button key={i} className={cls} disabled={done} onClick={() => onPick(i)} role="listitem">
              <span className="k">{done && c.ok ? <Icon n="check" /> : done && i === picked ? <Icon n="x" /> : 'ABCD'[i]}</span>
              {c.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function Feedback({ q, picked, children }) {
  const c = q.choices[picked]
  const [why, setWhy] = useState(false)
  return (
    <div className={`fb ${c.ok ? 'ok' : 'no'}`} aria-live="polite">
      <b><Icon n={c.ok ? 'check' : 'x'} />{c.ok ? 'Correct!' : 'Not quite'}</b>
      <p>{c.ok ? q.explain : `${c.why} ${q.explain}`}</p>
      {!c.ok && <p style={{ color: 'var(--soft)', fontSize: 14 }}>Saved to your Mistake list.</p>}
      {why && <Why q={q} you={c.label} />}
      <div className="row">
        {!c.ok && !why && whyKind(q) && <button className="btn" onClick={() => setWhy(true)}><Icon n="play" />Why? Watch it</button>}
        {children}
      </div>
    </div>
  )
}

// Countdown ring. Restarts whenever `id` changes; calls onEnd once at zero.
export function Ring({ secs = 60, id, onEnd, paused }) {
  const [left, setLeft] = useState(secs)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => { setLeft(secs) }, [id, secs])
  useEffect(() => {
    if (paused) return
    const h = setInterval(() => setLeft((l) => {
      if (l <= 1) { clearInterval(h); setTimeout(() => end.current?.(), 0); return 0 }
      return l - 1
    }), 1000)
    return () => clearInterval(h)
  }, [id, paused])
  const C = 2 * Math.PI * 40
  const low = left <= 10
  return (
    <div className="ring" role="timer" aria-label={`${left} seconds left`}>
      <svg viewBox="0 0 92 92" width="92" height="92">
        <circle cx="46" cy="46" r="40" fill="none" stroke="var(--mint)" strokeWidth="9" />
        <circle cx="46" cy="46" r="40" fill="none" stroke={low ? 'var(--warn)' : 'var(--teal)'} strokeWidth="9" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - left / secs)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
      </svg>
      <b>{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}<small>left</small></b>
    </div>
  )
}
