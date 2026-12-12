import { useEffect, useState } from 'react'
import { useStore, update } from './store.js'
import { Icon } from './ui.jsx'
import Today from './screens/Today.jsx'
import Learn from './screens/Learn.jsx'
import Lesson from './screens/Lesson.jsx'
import Practice from './screens/Practice.jsx'
import Mistakes from './screens/Mistakes.jsx'
import Mock from './screens/Mock.jsx'
import Agencies from './screens/Agencies.jsx'
import Progress from './screens/Progress.jsx'
import { Pomodoro } from './focus.jsx'

// Hash routes, e.g. #/practice?topic=percent&n=6 — works on GitHub Pages with no server config.
const parse = () => {
  const [path, qs] = (location.hash.slice(1) || '/today').split('?')
  return { path, q: Object.fromEntries(new URLSearchParams(qs)) }
}

const TABS = [['/today', 'Today', 'home'], ['/learn', 'Learn', 'book'], ['/mistakes', 'Mistakes', 'list'], ['/mock', 'Mock exam', 'timer']]
const TITLES = { '/today': 'CSC Reviewer', '/learn': 'Learn', '/mistakes': 'Mistake list', '/mock': 'Mock exam', '/lesson': 'Lesson', '/practice': 'Practice', '/agencies': 'Agencies', '/progress': 'Progress' }

export default function App() {
  const [r, setR] = useState(parse)
  const s = useStore()
  useEffect(() => {
    const f = () => { setR(parse()); window.scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  const dark = s.theme ? s.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  useEffect(() => { document.documentElement.dataset.focus = s.focus ? '1' : '' }, [s.focus])

  const Screen = { '/learn': Learn, '/lesson': Lesson, '/practice': Practice, '/mistakes': Mistakes, '/mock': Mock, '/agencies': Agencies, '/progress': Progress }[r.path] || Today
  const tab = ['/lesson', '/practice', '/agencies'].includes(r.path) ? '/learn' : r.path === '/progress' ? '/today' : r.path
  return (
    <>
      <header className="top">
        <img src="./csc-logo.png" alt="Civil Service Commission logo" />
        <div className="t"><b>{TITLES[r.path] || 'CSC Reviewer'}</b><small>Not affiliated with CSC</small></div>
        <Pomodoro />
        <button className="round" onClick={() => update(() => ({ theme: dark ? 'light' : 'dark' }))} aria-label={dark ? 'Switch to day mode' : 'Switch to night mode'}>
          <Icon n={dark ? 'sun' : 'moon'} />
        </button>
      </header>
      <main><Screen q={r.q} key={location.hash} /></main>
      {s.focus && <button className="btn exitfocus" onClick={() => update(() => ({ focus: false }))}>Exit focus mode</button>}
      <nav className="tabs" aria-label="Main"><div>
        {TABS.map(([h, label, ic]) => (
          <a key={h} href={'#' + h} aria-current={tab === h ? 'page' : undefined}><Icon n={ic} />{label}</a>
        ))}
      </div></nav>
    </>
  )
}
