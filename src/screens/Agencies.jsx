import { useState } from 'react'
import { AGENCIES, GROUPS, SRC } from '../content/agencies.js'
import { shuffle } from '../content/util.js'
import { Icon } from '../ui.jsx'
import { cheer } from '../focus.jsx'

const logo = (k) => `./logos/${k}.png`
const by = Object.fromEntries(AGENCIES.map((a) => [a.key, a]))

function Cards() {
  const [g, setG] = useState('all')
  const [open, setOpen] = useState({})
  const list = AGENCIES.filter((a) => g === 'all' || a.group === g)
  return (
    <>
      <p className="sub">Look at the logo and say the agency. Tap to check.</p>
      <div className="row" style={{ marginBottom: 12 }}>
        {['all', ...Object.keys(GROUPS)].map((k) => (
          <button key={k} className="btn" aria-pressed={g === k} onClick={() => setG(k)}>{k === 'all' ? 'All' : GROUPS[k].split(':')[0]}</button>
        ))}
      </div>
      <div className="flips">
        {list.map((a) => (
          <button key={a.key} className={`flip ${open[a.key] ? 'on' : ''}`} onClick={() => setOpen((o) => ({ ...o, [a.key]: !o[a.key] }))}
            aria-label={open[a.key] ? `${a.name}. ${a.job}` : `Logo card. Tap to see which agency.`}>
            <span className="face front"><img src={logo(a.key)} alt="" loading="lazy" /></span>
            <span className="face back"><b>{a.short}</b><small>{a.name}</small><span>{a.job}</span></span>
          </button>
        ))}
      </div>
    </>
  )
}

const round = () => shuffle(AGENCIES).slice(0, 4)

function Match() {
  const [set, setSet] = useState(round)
  const [jobs, setJobs] = useState(() => shuffle(set))
  const [sel, setSel] = useState(null)
  const [done, setDone] = useState([])
  const [bad, setBad] = useState(null)
  const [miss, setMiss] = useState(0)
  const tryJob = (j) => {
    if (!sel || done.includes(j)) return
    if (sel === j) { setDone((d) => [...d, j]); setSel(null); if (done.length + 1 === set.length) cheer() }
    else { setBad(j); setMiss((m) => m + 1); setTimeout(() => setBad(null), 700) }
  }
  const next = () => { const s = round(); setSet(s); setJobs(shuffle(s)); setDone([]); setSel(null); setMiss(0) }
  const won = done.length === set.length
  return (
    <>
      <p className="sub">Tap a logo, then tap what that agency does.</p>
      <div className="match">
        <div className="stack">
          {set.map((a) => (
            <button key={a.key} className={`card mlogo ${done.includes(a.key) ? 'ok' : sel === a.key ? 'sel' : ''}`} disabled={done.includes(a.key)}
              onClick={() => setSel(a.key)} aria-pressed={sel === a.key} aria-label={done.includes(a.key) ? a.name : 'Agency logo'}>
              <img src={logo(a.key)} alt="" />
              {done.includes(a.key) && <b>{a.short}</b>}
            </button>
          ))}
        </div>
        <div className="stack">
          {jobs.map((a) => (
            <button key={a.key} className={`card mjob ${done.includes(a.key) ? 'ok' : bad === a.key ? 'no' : ''}`} disabled={done.includes(a.key)} onClick={() => tryJob(a.key)}>
              {a.job}
            </button>
          ))}
        </div>
      </div>
      {bad && <p className="fbline no">Not that one. Look at the logo again.</p>}
      {won && (
        <div className="fb ok">
          <b><Icon n="check" />{miss ? `All matched, with ${miss} ${miss === 1 ? 'miss' : 'misses'}.` : 'All matched on the first try!'}</b>
          <div className="row"><button className="btn main" onClick={next}>Next round<Icon n="next" /></button></div>
        </div>
      )}
    </>
  )
}

// Branches map: tap a box to see what that part of government does.
const BOX = {
  legislative: { x: 6, y: 90, label: 'Legislative', sub: 'makes laws', keys: ['senate', 'house'],
    facts: ['Congress = Senate + House of Representatives.', 'Senators: 24, elected nationwide, 6-year terms, at most 2 terms in a row.', 'House members: 3-year terms, at most 3 terms in a row.', 'Approves the budget. Can impeach officials.'] },
  executive: { x: 126, y: 90, label: 'Executive', sub: 'carries out laws', keys: ['president', 'vp', 'dbm', 'deped', 'doh', 'dilg'],
    facts: ['Led by the President, elected for one 6-year term with no re-election.', 'The Vice President can serve at most 2 terms in a row.', 'Cabinet departments (DepEd, DOH, DILG and more) do the daily work.'] },
  judicial: { x: 246, y: 90, label: 'Judicial', sub: 'settles cases', keys: ['sc'],
    facts: ['The Supreme Court and the lower courts.', '15 justices: a Chief Justice and 14 Associate Justices.', 'Can strike down a law that goes against the Constitution.', 'Justices retire at 70.'] },
  independent: { x: 40, y: 330, w: 280, label: 'Independent bodies', sub: 'check all three', keys: ['csc', 'coa', 'comelec', 'ombudsman', 'chr'],
    facts: ['Constitutional commissions: CSC, COA and COMELEC.', 'The Ombudsman and CHR are independent too.', 'They are not under any branch, so they can watch over all of them.'] },
}
const CHECKS = [
  { d: 'M172 156 C150 210, 90 210, 68 160', label: 'President can veto a bill', lx: 150, ly: 214 },
  { d: 'M60 156 C70 270, 170 270, 180 160', label: 'Congress can override (2/3 vote)', lx: 170, ly: 264 },
  { d: 'M300 156 C290 340, 60 340, 50 160', label: 'Court can strike down a law', lx: 190, ly: 316 },
]

function MapView() {
  const [on, setOn] = useState('legislative')
  const [checks, setChecks] = useState(false)
  const b = BOX[on]
  return (
    <>
      <p className="sub">Tap a box to see who is in it and what it does.</p>
      <div className="card stage" style={{ padding: 8 }}>
        <svg viewBox="0 0 360 410" role="group" aria-label="Branches of the Philippine government">
          <defs><marker id="arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--warn)" /></marker></defs>
          <rect x="90" y="8" width="180" height="40" rx="12" fill="var(--teal)" />
          <text x="180" y="34" textAnchor="middle" fill="var(--card)" fontWeight="700" fontSize="16">1987 Constitution</text>
          {['legislative', 'executive', 'judicial'].map((k) => <path key={k} className="draw" d={`M180 48 L${BOX[k].x + 54} 90`} stroke="var(--mint)" strokeWidth="3" fill="none" />)}
          {Object.entries(BOX).map(([k, v]) => (
            <g key={k} role="button" tabIndex="0" aria-pressed={on === k} aria-label={`${v.label}: ${v.sub}`} style={{ cursor: 'pointer' }}
              onClick={() => setOn(k)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setOn(k)}>
              <rect x={v.x} y={v.y} width={v.w || 108} height="64" rx="14" fill="var(--card)" stroke={on === k ? 'var(--teal)' : 'var(--mint)'} strokeWidth={on === k ? 4 : 2} />
              <text x={v.x + (v.w || 108) / 2} y={v.y + 28} textAnchor="middle" fontWeight="700" fontSize="15" fill="var(--ink)">{v.label}</text>
              <text x={v.x + (v.w || 108) / 2} y={v.y + 48} textAnchor="middle" fontSize="12" fill="var(--soft)">{v.sub}</text>
            </g>
          ))}
          {checks && CHECKS.map((c, i) => (
            <g key={i}>
              <path className="draw" d={c.d} stroke="var(--warn)" strokeWidth="3" fill="none" markerEnd="url(#arw)" style={{ animationDelay: `${i * 0.6}s` }} />
              <text className="fade" x={c.lx} y={c.ly} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--warn)" stroke="var(--card)" strokeWidth="5" paintOrder="stroke" style={{ animationDelay: `${i * 0.6 + 0.5}s` }}>{c.label}</text>
            </g>
          ))}
        </svg>
      </div>
      <button className="btn" aria-pressed={checks} onClick={() => setChecks((c) => !c)} style={{ margin: '10px 0' }}>
        <Icon n="play" />{checks ? 'Hide checks and balances' : 'Show checks and balances'}
      </button>
      <div className="card" key={on}>
        <b style={{ fontSize: '1.15em' }}>{b.label}: {b.sub}</b>
        <ul className="facts">{b.facts.map((f) => <li key={f}>{f}</li>)}</ul>
        <div className="logos">
          {b.keys.map((k) => <figure key={k}><img src={logo(k)} alt="" /><figcaption>{by[k].short}</figcaption></figure>)}
        </div>
      </div>
    </>
  )
}

const TABS = { cards: ['Logo cards', Cards], match: ['Match game', Match], map: ['Branches map', MapView] }

export default function Agencies() {
  const [tab, setTab] = useState('cards')
  const View = TABS[tab][1]
  return (
    <>
      <h1>Government agencies</h1>
      <div className="row" role="tablist" style={{ marginBottom: 6 }}>
        {Object.entries(TABS).map(([k, [label]]) => (
          <button key={k} role="tab" className={`btn grow ${tab === k ? 'main' : ''}`} aria-selected={tab === k} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      <View />
      <div className="credit">
        Logos are shown for study only. This app is not affiliated with any of these agencies.
        Images from Wikimedia Commons: public domain, except the PhilHealth logo (CC BY-SA 4.0).{' '}
        <details><summary>Sources</summary>{AGENCIES.map((a) => <a key={a.key} href={SRC[a.key][0]} target="_blank" rel="noreferrer">{a.short} ({SRC[a.key][1]})</a>)}</details>
      </div>
    </>
  )
}
