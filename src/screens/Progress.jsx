import { useEffect } from 'react'
import { SECTIONS } from '../content/questions.js'
import { MOCKS } from '../content/exam.js'
import { readiness, bestStreak, BADGES, earned } from '../content/progress.js'
import { useStore, update, streak, today } from '../store.js'
import { Icon, Bar } from '../ui.jsx'
import { cheer } from '../focus.jsx'

// Half-circle gauge with the 80% passing line.
export function Gauge({ v, pass, size = 220 }) {
  const r = 80, C = Math.PI * r, a = Math.PI * (1 - pass)
  return (
    <svg viewBox="0 0 200 118" width={size} role="img" aria-label={`${Math.round(v * 100)}% ready. Passing is ${Math.round(pass * 100)}%.`}>
      <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--mint)" strokeWidth="18" strokeLinecap="round" />
      <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke={v >= pass ? 'var(--ok)' : 'var(--teal)'} strokeWidth="18" strokeLinecap="round"
        strokeDasharray={C} strokeDashoffset={C * (1 - v)} style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
      <line x1={100 + 66 * Math.cos(a)} y1={100 - 66 * Math.sin(a)} x2={100 + 98 * Math.cos(a)} y2={100 - 98 * Math.sin(a)} stroke="var(--warn)" strokeWidth="3" />
      <text x="100" y="92" textAnchor="middle" fontSize="34" fontWeight="700" fill="var(--ink)">{Math.round(v * 100)}%</text>
      <text x="100" y="114" textAnchor="middle" fontSize="12" fill="var(--soft)">ready · pass line {Math.round(pass * 100)}%</text>
    </svg>
  )
}

export function ReadyCard() {
  const s = useStore()
  const r = readiness(s, s.target || 'pro')
  return (
    <a className="card item" href="#/progress" style={{ textDecoration: 'none', color: 'inherit' }}>
      <Gauge v={r.v} pass={r.pass} size={120} />
      <span className="grow"><b>Exam readiness</b><small>{r.v >= r.pass ? 'At the passing line. Keep it there with mocks.' : `Work on ${SECTIONS[r.weakest].name} next.`} Tap for badges and details.</small></span>
      <Icon n="next" />
    </a>
  )
}

function Week({ days }) {
  const set = new Set(days), d = new Date()
  d.setDate(d.getDate() - 6)
  const list = Array.from({ length: 7 }, () => { const x = d.toLocaleDateString('en-CA'); const w = d.toLocaleDateString('en', { weekday: 'narrow' }); d.setDate(d.getDate() + 1); return [x, w] })
  return (
    <div className="week">
      {list.map(([x, w]) => <span key={x} className={set.has(x) ? 'on' : ''} title={x}>{set.has(x) ? <Icon n="flame" /> : null}<small>{x === today() ? 'Today' : w}</small></span>)}
    </div>
  )
}

export default function Progress() {
  const s = useStore()
  const target = s.target || 'pro'
  const r = readiness(s, target)
  const got = earned(s)
  const fresh = got.filter((id) => !(s.seenBadges || []).includes(id))
  useEffect(() => {
    if (!fresh.length) return
    cheer()
    const h = setTimeout(() => update(() => ({ seenBadges: got })), 4000)
    return () => clearTimeout(h)
  }, [fresh.join()])
  const st = streak(s.days)
  return (
    <>
      <h1>Your progress</h1>
      <div className="card" style={{ textAlign: 'center' }}>
        <div className="row" style={{ justifyContent: 'center', marginBottom: 8 }}>
          {['pro', 'sub'].map((k) => <button key={k} className={`btn ${target === k ? 'main' : ''}`} aria-current={target === k} onClick={() => update(() => ({ target: k }))}>{MOCKS[k].name}</button>)}
        </div>
        <Gauge v={r.v} pass={r.pass} />
        <p className="sub" style={{ margin: '6px 0 12px' }}>Based on how many you get right, how much you've practiced, the level you reach, and your latest mock.</p>
        <div className="stack" style={{ textAlign: 'left' }}>
          {Object.entries(r.secs).map(([k, x]) => (
            <div key={k}>
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 15 }}>
                <b>{SECTIONS[k].name}{k === r.weakest ? ' · work on this' : ''}</b>
                <span style={{ color: 'var(--soft)' }}>{x.n ? `${Math.round(x.acc * 100)}% right of ${x.n}` : 'not tried'}</span>
              </div>
              <Bar v={x.v} c={SECTIONS[k].color} />
            </div>
          ))}
        </div>
        <a className="btn main" style={{ marginTop: 14 }} href={`#/practice?mix=${r.weakest}&n=10`}>Practice {SECTIONS[r.weakest].name}<Icon n="next" /></a>
      </div>

      <h2>Streak</h2>
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <b style={{ fontSize: 20 }}><Icon n="flame" /> {st} {st === 1 ? 'day' : 'days'} in a row</b>
          <span style={{ color: 'var(--soft)' }}>Best: {bestStreak(s.days)}</span>
        </div>
        <Week days={s.days} />
        <small style={{ color: 'var(--soft)' }}>Answer one question a day to keep it going.</small>
      </div>

      <h2>Badges · {got.length} of {BADGES.length}</h2>
      <div className="badges">
        {BADGES.map((b) => {
          const on = got.includes(b.id)
          return (
            <div key={b.id} className={`badge ${on ? 'on' : ''} ${fresh.includes(b.id) ? 'new' : ''}`}>
              <span className="medal"><Icon n={on ? 'check' : 'lock'} /></span>
              <b>{b.name}</b><small>{fresh.includes(b.id) ? 'New!' : b.how}</small>
            </div>
          )
        })}
      </div>
    </>
  )
}
