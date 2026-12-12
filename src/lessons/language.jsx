import { useState } from 'react'
import { pick, shuffle } from '../content/util.js'
import { CONTEXT } from '../content/questions.js'
import { verbal as RV } from '../content/ref/verbal.js'
import { OrderTask, clamp } from './kit.jsx'

const big = { fontSize: 'calc(var(--cap) * 1.05)', lineHeight: 1.6, fontWeight: 600, padding: '18px 14px', margin: 0 }
const mark = (on, color = 'var(--mint)') => ({ background: on ? color : 'transparent', borderRadius: 8, padding: '0 6px', transition: 'background .4s' })

/* ---------- Meaning from context ---------- */
function Sentence({ p, fill, hl = 1, color }) {
  const [a, b] = p.s.split(p.w)
  return <p style={big}>{a}<span style={mark(hl, color)}>{fill ?? p.w}</span>{b}</p>
}
function ContextTask({ p, solve, say }) {
  const [got, setGot] = useState(null)
  return <>
    <Sentence p={p} fill={got ?? '_____'} color={got == null ? undefined : got === p.right ? 'color-mix(in srgb, var(--ok) 25%, transparent)' : 'color-mix(in srgb, var(--bad) 20%, transparent)'} />
    <div className="row" style={{ padding: '0 12px 12px' }}>
      {p.opts.map((o) => <button key={o} className="btn" onClick={() => { setGot(o); if (o === p.right) solve(`"${o}" fits every part of the sentence.`); else say(`Read it with "${o}". Does the rest of the sentence agree? Try another.`) }}>{o}</button>)}
    </div>
  </>
}
export const context = {
  title: 'Word meaning: the sentence is the clue', section: 'verbal',
  make: () => { const [s, w, right, wrong] = pick(CONTEXT); return { s, w, right, opts: shuffle([right, ...wrong]) } },
  steps: [
    { html: true, dur: 1.2, cap: (p) => `New word: "${p.w}". Don't panic.`, hint: () => 'You don\'t need to know it. The sentence will tell you.', view: (p, t) => <Sentence p={p} hl={t > 0.3} /> },
    { html: true, dur: 1.4, cap: () => 'Cover the word and read the rest.', hint: () => 'What would make sense in the gap?', view: (p) => <Sentence p={p} fill="_____" /> },
    { html: true, cap: () => 'Your turn: tap a meaning to drop it into the gap.', hint: () => 'The right one makes the whole sentence true.', Task: ContextTask },
  ],
}

/* ---------- Subject–verb agreement ---------- */
const AG = [
  { words: ['The', 'list', 'of', 'names'], core: 1, sing: true },
  { words: ['The', 'boxes', 'on', 'the', 'shelf'], core: 1, sing: false },
  { words: ['The', 'leader,', 'along', 'with', 'the', 'interns,'], core: 1, sing: true },
  { words: ['Each', 'of', 'the', 'clerks'], core: 0, sing: true },
  { words: ['The', 'folders', 'in', 'the', 'cabinet'], core: 1, sing: false },
  { words: ['One', 'of', 'the', 'forms'], core: 0, sing: true },
]
function Subject({ p, struck = 0, pick: tap, picked }) {
  return <p style={big}>
    {p.words.map((w, i) => {
      const extra = i > p.core
      const st = { ...mark(picked === i, picked === p.core ? 'color-mix(in srgb, var(--ok) 25%, transparent)' : 'color-mix(in srgb, var(--bad) 20%, transparent)'), opacity: extra ? 1 - struck * 0.6 : 1, textDecoration: extra && struck ? 'line-through' : 'none', cursor: tap ? 'pointer' : 'default' }
      if (!tap && struck && i === p.core) Object.assign(st, mark(1))
      return <span key={i}>{tap ? <button className="btn" style={{ ...st, minHeight: 40, margin: 2 }} onClick={() => tap(i)}>{w}</button> : <span style={st}>{w}</span>} </span>
    })}
    <span style={mark(1, 'var(--tint)')}>___</span> ready.
  </p>
}
function CoreTask({ p, solve, say }) {
  const [picked, setPicked] = useState(null)
  return <Subject p={p} picked={picked} pick={(i) => { setPicked(i); if (i === p.core) solve(`"${p.words[i]}" is the subject. The rest just describes it.`); else say(i > p.core ? 'That word is in the extra part. Which word is the main thing?' : 'Look for the main noun (or "each" / "one").') }} />
}
export const agreement = {
  title: 'Find the real subject', section: 'verbal',
  make: () => pick(AG),
  steps: [
    { html: true, dur: 1, cap: () => 'Which verb fits: is or are?', hint: () => 'The verb must match its subject, not the nearest word.', view: (p) => <Subject p={p} /> },
    { html: true, cap: () => 'Your turn: tap the word the verb must agree with.', hint: () => 'Ignore the describing words for now.', Task: CoreTask },
    { html: true, dur: 1.6, cap: (p) => `Cross out the extra words: "${p.words[p.core]}" is ${p.sing ? 'one thing' : 'many things'}.`, hint: (p) => `${p.sing ? 'One' : 'Many'} → "${p.sing ? 'is' : 'are'}".`, view: (p, t) => <Subject p={p} struck={clamp(t * 2)} /> },
    { cap: () => 'So which verb?', hint: () => 'Match it to the real subject.', check: (p) => ({ right: p.sing ? 'is' : 'are', opts: ['is', 'are'] }), yes: (p) => `Yes: "${p.words.join(' ')} ${p.sing ? 'is' : 'are'} ready."`, no: (p) => `"${p.words[p.core]}" is ${p.sing ? 'only one' : 'more than one'}.` },
  ],
}

/* ---------- Paragraph order ---------- */
const LINKERS = /\b(Consequently|Then|Finally|However|As a result|After|Next|First|began|So)\b/
const PARA = RV.filter((t) => /Paragraph organization|Pag-aayos/.test(t[0])).map((t) => {
  const parts = [...t[1].matchAll(/\((\d)\)\s*([^()]+?)(?=\s*\(\d\)|$)/g)].map((m) => m[2].trim())
  return { intro: t[1].split('(1)')[0].trim(), parts, order: t[2].split(/[–-]/).map((d) => +d - 1), why: t[6] }
}).filter((x) => x.parts.length >= 3 && x.order.length === x.parts.length)
const Lines = ({ p, hl }) => <div className="stack" style={{ padding: 10 }}>{p.parts.map((x, i) => {
  const m = hl && x.match(LINKERS)
  return <div key={i} className="choice" style={{ cursor: 'default' }}><span className="k">?</span><span>{m ? <>{x.slice(0, m.index)}<span style={mark(1, 'color-mix(in srgb, var(--b) 30%, transparent)')}>{m[0]}</span>{x.slice(m.index + m[0].length)}</> : x}</span></div>
})}</div>
export const paragraph = {
  title: 'Paragraph order: find the opener', section: 'verbal',
  make: () => pick(PARA),
  steps: [
    { html: true, dur: 1, cap: () => 'These lines are mixed up.', hint: () => 'One of them sets the scene. That one goes first.', view: (p) => <Lines p={p} /> },
    { html: true, dur: 1.4, cap: () => 'Linking words point backward.', hint: () => '"Consequently", "then", "began" need something before them.', view: (p) => <Lines p={p} hl /> },
    { html: true, cap: () => 'Your turn: tap the lines in order.', hint: () => 'Opener first, result last.', Task: ({ p, solve, say }) => <OrderTask items={p.parts} order={p.order} solve={(m) => solve(`${m} ${p.why}`)} say={say} why={() => 'Not yet. Which line needs nothing before it? Then what follows from it?'} /> },
  ],
}
