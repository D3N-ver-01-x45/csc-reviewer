import { useEffect, useRef, useState } from 'react'
import { LESSONS } from '../lessons/index.js'
import { TOPICS } from '../content/questions.js'
import { update } from '../store.js'
import { Icon, SecChip } from '../ui.jsx'
import { FocusBar, cheer } from '../focus.jsx'
import { shuffle } from '../content/util.js'
import { Svg } from '../lessons/kit.jsx'

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const FONTS = { lex: "'Lexend', system-ui, sans-serif", atk: "'Atkinson Hyperlegible', system-ui, sans-serif" }

// Plays any lesson step by step. #/lesson?topic=percent (work problems also take a, b, k).
export default function Lesson({ q }) {
  const topic = LESSONS[q.topic] ? q.topic : 'workrate'
  const L = LESSONS[topic]
  const [p, setP] = useState(() => L.make(q))
  const [i, setI] = useState(0)
  const [t, setT] = useState(reduce ? 1 : 0)
  const [spd, setSpd] = useState(1)
  const [say, setSay] = useState(false)
  const [big, setBig] = useState(document.documentElement.dataset.big === '1')
  const [picks, setPicks] = useState({})
  const [hint, setHint] = useState(null)
  const [solved, setSolved] = useState(false)
  const [run, setRun] = useState(0)
  const skip = useRef(false) // set by Next to jump the running animation to its end
  const s = L.steps[i]
  const last = i === L.steps.length - 1
  const blocked = (s.check || s.Task) && !solved

  useEffect(() => {
    if (reduce || !s.view) { setT(1); return }
    let raf, prev = performance.now(), cur = 0
    const dur = s.durOf ? s.durOf(p) : s.dur || 1.5
    setT(0)
    skip.current = false
    const tick = (now) => {
      cur = skip.current ? 1 : Math.min(1, cur + ((now - prev) / 1000) * spd / dur)
      prev = now
      setT(cur)
      if (cur < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [i, spd, s, p, run])
  useEffect(() => { setPicks({}); setHint(null); setSolved(false) }, [i, run])
  useEffect(() => {
    if (!say) return
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(`${s.cap(p)}. ${hint || s.hint(p)}`); u.rate = 0.95; speechSynthesis.speak(u) } catch { /* no speech support */ }
  }, [i, say, s, p, hint])
  useEffect(() => () => { try { speechSynthesis.cancel() } catch { /* none */ } }, [])
  useEffect(() => { if (last && q.bite) update((st) => ({ done: { ...st.done, [q.bite]: true } })) }, [last, q.bite])

  const opts = useRef({})
  const key = `${i}-${run}`
  if (s.check && !opts.current[key]) opts.current[key] = shuffle([...new Set(s.check(p).opts.filter((v) => typeof v !== 'number' || v > 0))].slice(0, 4))

  const next = () => {
    if (t < 1 && s.view) { skip.current = true; setT(1); return } // first tap finishes the animation
    if (blocked) return
    if (last) { setP(L.make(q.a ? {} : q)); setI(0); opts.current = {}; return } // start over with new numbers
    setI(i + 1)
  }
  const solve = (msg) => { setSolved(true); setHint(msg); cheer() }
  const choose = (v) => {
    const c = s.check(p)
    if (v === c.right) { setPicks({ ...picks, [v]: 'ok' }); solve(s.yes(p)); if (!last) setTimeout(() => setI((x) => x + 1), reduce ? 400 : 1400) }
    else { setPicks({ ...picks, [v]: 'no' }); setHint(s.no(p, v)) }
  }
  useEffect(() => {
    const k = (e) => {
      if (e.target.closest('select,input,textarea,button')) return
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft' && i > 0) setI(i - 1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })

  const Task = s.Task
  return (
    <>
      <SecChip section={L.section}>{TOPICS[topic]?.name}</SecChip>
      <h1>{L.title}</h1>
      <section className="stage" aria-label="Animated lesson">
        {Task ? <Task key={key} p={p} solve={solve} say={setHint} />
          : s.html ? s.view(p, t)
          : s.view ? <Svg label={s.cap(p)}>{s.view(p, t)}</Svg>
          : <p className="cap" style={{ padding: 16, margin: 0 }}>{s.cap(p)}</p>}
      </section>
      <div className="dots" aria-hidden="true">{L.steps.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
      <p className="cap" aria-live="polite">{s.cap(p)}</p>
      <p className="hint" aria-live="polite" style={solved ? { color: 'var(--ok)', fontWeight: 600 } : undefined}>{hint || s.hint(p)}</p>
      {s.check && (
        <div className="row" style={{ marginBottom: 12 }}>
          {opts.current[key].map((v) => (
            <button key={v} className={`btn pick ${picks[v] || ''}`} disabled={!!picks[v] || solved} onClick={() => choose(v)}>{v}</button>
          ))}
        </div>
      )}
      <div className="row">
        <button className="btn" onClick={() => setI(i - 1)} disabled={i === 0}><Icon n="back" />Back</button>
        <button className="btn" onClick={() => setRun(run + 1)}><Icon n="replay" />Replay</button>
        <button className="btn main grow" onClick={next} disabled={blocked && !(t < 1 && s.view)}>{blocked ? 'Solve it to go on' : last ? 'New numbers' : 'Next'}<Icon n="next" /></button>
      </div>
      {last && (
        <div className="row" style={{ marginTop: 12 }}>
          <a className="btn main grow" href={`#/practice?topic=${topic}&n=6`}>Practice this<Icon n="next" /></a>
        </div>
      )}
      <div className="row tools">
        <label>Speed <select value={spd} onChange={(e) => setSpd(+e.target.value)}><option value="0.5">Slow</option><option value="0.75">Calm</option><option value="1">Normal</option><option value="1.6">Fast</option></select></label>
        <button className="btn" aria-pressed={say} onClick={() => { setSay(!say); if (say) try { speechSynthesis.cancel() } catch { /* none */ } }}>Read aloud</button>
        <button className="btn" aria-pressed={big} onClick={() => { const b = !big; setBig(b); document.documentElement.dataset.big = b ? '1' : '' }}>Bigger text</button>
        <label>Font <select defaultValue={getComputedStyle(document.documentElement).getPropertyValue('--font').includes('Atkinson') ? 'atk' : 'lex'} onChange={(e) => document.documentElement.style.setProperty('--font', FONTS[e.target.value])}><option value="lex">Lexend</option><option value="atk">Atkinson Hyperlegible</option></select></label>
      </div>
      <FocusBar />
    </>
  )
}
