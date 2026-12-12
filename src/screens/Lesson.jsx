import { useEffect, useRef, useState } from 'react'
import { STEPS, durOf, mk, CTX } from '../content/workrate.js'
import { update } from '../store.js'
import { Icon, SecChip } from '../ui.jsx'
import { shuffle } from '../content/util.js'

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const FONTS = { lex: "'Lexend', system-ui, sans-serif", atk: "'Atkinson Hyperlegible', system-ui, sans-serif" }

// The animated work-rate lesson. ?a=6&b=3&k=paint replays a specific problem.
export default function Lesson({ q }) {
  const p = useRef(mk(+q.a || 6, +q.b || 3, CTX[q.k] ? q.k : 'paint')).current
  const [i, setI] = useState(0)
  const [t, setT] = useState(reduce ? 1 : 0)
  const [spd, setSpd] = useState(1)
  const [say, setSay] = useState(false)
  const [big, setBig] = useState(document.documentElement.dataset.big === '1')
  const [picks, setPicks] = useState({}) // check-step answers: value -> 'ok' | 'no'
  const [hint, setHint] = useState(null)
  const [run, setRun] = useState(0) // bumps to replay the same step
  const s = STEPS[i]
  const last = i === STEPS.length - 1

  // animation clock
  useEffect(() => {
    if (reduce) { setT(1); return }
    let raf, prev = performance.now(), cur = 0
    setT(0)
    const tick = (now) => {
      cur = Math.min(1, cur + ((now - prev) / 1000) * spd / durOf(s, p))
      prev = now
      setT(cur)
      if (cur < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [i, spd, s, p, run])

  useEffect(() => { setPicks({}); setHint(null) }, [i])
  useEffect(() => {
    if (!say) return
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(`${s.cap(p)}. ${s.hint(p)}`); u.rate = 0.95; speechSynthesis.speak(u) } catch { /* no speech support */ }
  }, [i, say, s, p])
  useEffect(() => () => { try { speechSynthesis.cancel() } catch { /* none */ } }, [])
  useEffect(() => { if (last && q.bite) update((st) => ({ done: { ...st.done, [q.bite]: true } })) }, [last, q.bite])

  const opts = useRef({})
  if (s.check && !opts.current[i]) opts.current[i] = shuffle([...new Set(s.check(p).opts.filter((v) => v > 0))].slice(0, 4))

  const next = () => {
    if (t < 1 && !s.check) { setT(1); return } // first tap finishes the animation
    setI(last ? 0 : i + 1)
  }
  const choose = (v) => {
    if (v === p.r) {
      setPicks({ ...picks, [v]: 'ok' }); setHint(s.yes(p))
      setTimeout(() => setI((x) => x + 1), reduce ? 300 : 1100)
    } else { setPicks({ ...picks, [v]: 'no' }); setHint(s.no(p)) }
  }
  useEffect(() => {
    const k = (e) => {
      if (e.target.closest('select,input,textarea')) return
      if (e.key === 'ArrowRight' && !s.check) next()
      if (e.key === 'ArrowLeft' && i > 0) setI(i - 1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })

  return (
    <>
      <SecChip section="numerical">Work problems</SecChip>
      <h1>Two people, one job</h1>
      <section className="stage" aria-label="Animated lesson">
        <svg viewBox="0 0 640 380" role="img" aria-label={s.cap(p)} dangerouslySetInnerHTML={{ __html: s.draw(p, t) }} />
      </section>
      <div className="dots" aria-hidden="true">{STEPS.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
      <p className="cap" aria-live="polite">{s.cap(p)}</p>
      <p className="hint">{hint || s.hint(p)}</p>
      {s.check && (
        <div className="row" style={{ marginBottom: 12 }}>
          {opts.current[i].map((v) => (
            <button key={v} className={`btn pick ${picks[v] || ''}`} disabled={picks[v] === 'no' || picks[v] === 'ok'} onClick={() => choose(v)}>{v}</button>
          ))}
        </div>
      )}
      <div className="row">
        <button className="btn" onClick={() => setI(i - 1)} disabled={i === 0}><Icon n="back" />Back</button>
        <button className="btn" onClick={() => setRun(run + 1)}><Icon n="replay" />Replay</button>
        <button className="btn main grow" onClick={next} disabled={!!s.check}>{last ? 'Start over' : 'Next'}<Icon n="next" /></button>
      </div>
      {last && (
        <div className="row" style={{ marginTop: 12 }}>
          <a className="btn main grow" href="#/practice?topic=workrate&n=6">Practice with new numbers<Icon n="next" /></a>
        </div>
      )}
      <div className="row tools">
        <label>Speed <select value={spd} onChange={(e) => setSpd(+e.target.value)}><option value="0.5">Slow</option><option value="0.75">Calm</option><option value="1">Normal</option><option value="1.6">Fast</option></select></label>
        <button className="btn" aria-pressed={say} onClick={() => { setSay(!say); if (say) try { speechSynthesis.cancel() } catch { /* none */ } }}>Read aloud</button>
        <button className="btn" aria-pressed={big} onClick={() => { const b = !big; setBig(b); document.documentElement.dataset.big = b ? '1' : '' }}>Bigger text</button>
        <label>Font <select defaultValue={getComputedStyle(document.documentElement).getPropertyValue('--font').includes('Atkinson') ? 'atk' : 'lex'} onChange={(e) => document.documentElement.style.setProperty('--font', FONTS[e.target.value])}><option value="lex">Lexend</option><option value="atk">Atkinson Hyperlegible</option></select></label>
      </div>
    </>
  )
}
