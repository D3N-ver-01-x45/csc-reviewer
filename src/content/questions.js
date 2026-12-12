// Original question generators. Numbers and wording change every time, so learners
// practice the idea instead of memorizing an answer. Nothing here is copied from a
// reviewer book or a past exam.
//
// Every generator takes a level (1 to 3). Level 1 uses easy-to-spot wrong choices.
// Levels 2 and 3 use traps: answers you get from a common mistake, close to the right
// one, so several choices feel right. Each wrong choice still explains why it's wrong.
import { ri, pick, shuffle, frac, makeQ } from './util.js'
import { workRateQ } from './workrate.js'

export const SECTIONS = {
  numerical: { name: 'Numerical', blurb: 'Work problems, percent, fractions', color: 'var(--s-num)', icon: 'calc' },
  analytical: { name: 'Analytical', blurb: 'Number series, analogy, logic', color: 'var(--s-ana)', icon: 'nodes' },
  verbal: { name: 'Verbal', blurb: 'Word meaning, grammar', color: 'var(--s-ver)', icon: 'text' },
  clerical: { name: 'Clerical', blurb: 'Filing, spotting differences', color: 'var(--s-cle)', icon: 'clip' },
  general: { name: 'General Info', blurb: 'Constitution, agencies, RA 6713', color: 'var(--s-gen)', icon: 'bank' },
}
const n2 = (v) => (Number.isInteger(v) ? v : +v.toFixed(2))
const peso = (v) => `₱${n2(v).toLocaleString('en-PH')}`

/* ---------- Numerical ---------- */
function percentQ(level = 1) {
  if (level === 1) {
    const pct = pick([5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75])
    const base = ri(2, 30) * pick([10, 20, 40])
    const ans = (pct * base) / 100
    const who = pick(['A barangay', 'A school', 'An office', 'A cooperative'])
    const thing = pick([['budget of', 'pesos', 'goes to supplies'], ['staff of', 'people', 'work from home'], ['batch of', 'forms', 'have errors']])
    return makeQ({
      section: 'numerical', topic: 'percent', level,
      text: `${who} has a ${thing[0]} ${base} ${thing[1]}. ${pct}% of it ${thing[2]}. How many ${thing[1]} is that?`,
      right: `${n2(ans)}`,
      wrong: [
        { label: `${n2(base / pct)}`, why: `Dividing by the percent flips the idea. ${pct}% means ${pct} out of every 100.` },
        { label: `${n2(base - ans)}`, why: `That is the part that is left over, not the ${pct}%.` },
        { label: `${n2(ans * 10)}`, why: `The decimal point slipped. ${pct}% is ${pct / 100} of the whole.` },
        { label: `${n2(base + ans)}`, why: `That adds the share on top of the whole. The question asks for the share only.` },
      ],
      explain: `${pct}% = ${pct} out of 100. ${base} ÷ 100 × ${pct} = ${n2(ans)}.`,
    })
  }
  if (level === 2) {
    // discount: the new price, with the discount itself and "subtract the number" as traps
    const P = ri(4, 40) * 50, d = pick([10, 15, 20, 25, 30, 40])
    const off = (P * d) / 100
    const item = pick(['A printer', 'An office chair', 'A filing cabinet', 'A box of bond paper'])
    return makeQ({
      section: 'numerical', topic: 'percent', level,
      text: `${item} costs ${peso(P)}. It is on sale at ${d}% off. What is the sale price?`,
      right: peso(P - off),
      wrong: shuffle([
        { label: peso(off), why: `${peso(off)} is how much you save. The question asks what you pay.` },
        { label: peso(P - d), why: `That takes away ${d} pesos, not ${d}%. ${d}% of ${peso(P)} is ${peso(off)}.` },
        { label: peso(P - off / 10), why: `The decimal point slipped. ${d}% is ${d / 100} of the price, so the discount is ${peso(off)}.` },
        { label: peso(P - 2 * off), why: `That takes the discount off twice. Take it off once.` },
      ]),
      explain: `${d}% of ${peso(P)} = ${peso(off)}. ${peso(P)} − ${peso(off)} = ${peso(P - off)}.`,
    })
  }
  // level 3: up x% then down x% does not cancel
  const P = ri(2, 20) * 100, x = pick([10, 20, 25, 50])
  const up = P * (1 + x / 100), end = up * (1 - x / 100)
  return makeQ({
    section: 'numerical', topic: 'percent', level,
    text: `A worker earns ${peso(P)} a week. Pay goes up ${x}%, and a month later it goes down ${x}%. What is the weekly pay now?`,
    right: peso(end),
    wrong: shuffle([
      { label: peso(P), why: `Up ${x}% then down ${x}% feels like it cancels, but the drop is ${x}% of a bigger number (${peso(up)}), so you end lower.` },
      { label: peso(up), why: `That is the pay after the raise only. It then went down ${x}%.` },
      { label: peso(P * (1 + (x * x) / 10000)), why: `The change is a loss, not a gain. The drop is taken from the higher pay.` },
      { label: peso(P - (P * x) / 100), why: `That takes ${x}% off the old pay and ignores the raise.` },
    ]),
    explain: `After the raise: ${peso(P)} + ${x}% = ${peso(up)}. Then ${x}% of ${peso(up)} = ${peso(up - end)} comes off: ${peso(end)}.`,
  })
}

function fractionQ(level = 1) {
  const d1 = pick([2, 3, 4, 5, 6]), d2 = pick([2, 3, 4, 6, 8].filter((d) => d !== d1))
  let n1 = ri(1, d1 - 1), n2v = ri(1, d2 - 1)
  const L = d1 * d2
  if (level === 1) {
    const sum = n1 * d2 + n2v * d1
    return makeQ({
      section: 'numerical', topic: 'fraction', level,
      text: `Rosa reads ${n1}/${d1} of a report in the morning and ${n2v}/${d2} of it after lunch. What part of the report has she read?`,
      right: frac(sum, L),
      wrong: [
        { label: `${n1 + n2v}/${d1 + d2}`, why: `Adding tops and bottoms separately doesn't work. Cut both into the same size pieces first.` },
        { label: frac(n1 * n2v, L), why: `That multiplies the parts. Reading more adds to what she has read.` },
        { label: `${n1 + n2v}/${Math.max(d1, d2)}`, why: `The pieces are different sizes. Change both to ${L}ths before adding.` },
      ],
      explain: `Make the pieces the same size: ${n1}/${d1} = ${n1 * d2}/${L}, ${n2v}/${d2} = ${n2v * d1}/${L}. Add: ${sum}/${L} = ${frac(sum, L)}.`,
    })
  }
  // levels 2-3: subtraction, "what is left" — traps are one piece off or the part used
  if (n1 * d2 <= n2v * d1) { n1 = d1 - 1; n2v = 1 }
  if (n1 * d2 <= n2v * d1) return fractionQ(1) // shortcut: tiny denominators can't make a valid pair; fall back
  const a = n1 * d2, b = n2v * d1, diff = a - b
  const whole = level === 3
  const text = whole
    ? `A tank was ${n1}/${d1} full. The office used ${n2v}/${d2} of the whole tank. What part of the tank is empty now?`
    : `A tank was ${n1}/${d1} full. The office used ${n2v}/${d2} of the whole tank. What part of the tank is still full?`
  const right = whole ? frac(L - diff, L) : frac(diff, L)
  return makeQ({
    section: 'numerical', topic: 'fraction', level, text, right,
    wrong: [
      { label: whole ? frac(diff, L) : frac(L - diff, L), why: whole ? `That is the part still full. The question asks for the empty part.` : `That is the empty part. The question asks what is still full.` },
      ...shuffle([+1, -1, +2].map((k) => (whole ? L - diff : diff) + k).filter((v) => v > 0 && v < L)).map((v) => ({ label: frac(v, L), why: `One piece off. Recheck: ${n1}/${d1} = ${a}/${L} and ${n2v}/${d2} = ${b}/${L}.` })),
      { label: frac(b, L), why: `That is the part the office used, not the answer.` },
      { label: frac(a, L), why: `That is how full the tank was at the start.` },
      { label: frac(a + b, L), why: `That adds the two amounts. The office used some, so subtract.` },
      { label: frac(1, L), why: `Recheck the subtraction: ${a} − ${b} = ${diff} pieces still full.` },
    ],
    explain: `Same size pieces: ${n1}/${d1} = ${a}/${L}, ${n2v}/${d2} = ${b}/${L}. Still full: ${a} − ${b} = ${diff}/${L}${whole ? `. Empty: ${L} − ${diff} = ${L - diff}/${L} = ${right}` : ` = ${right}`}.`,
  })
}

/* ---------- Analytical ---------- */
function seriesQ(level = 1) {
  const kind = pick(level === 1 ? ['add', 'mul'] : level === 2 ? ['grow', 'alt'] : ['muladd', 'fib', 'alt'])
  let s, next, rule, trap
  if (kind === 'add') { const a = ri(2, 30), d = ri(2, 9) * pick([1, -1]); s = [0, 1, 2, 3, 4].map((i) => a + 50 * (d < 0) + d * i); next = s[4] + d; rule = `Each number ${d > 0 ? 'adds' : 'takes away'} ${Math.abs(d)}.` }
  else if (kind === 'mul') { const a = ri(1, 5), r = pick([2, 3]); s = [0, 1, 2, 3, 4].map((i) => a * r ** i); next = s[4] * r; rule = `Each number is ${r} times the one before.` }
  else if (kind === 'grow') { const a = ri(1, 10), d = ri(1, 3); s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] + d * i); next = s[4] + d * 5; rule = `The jumps grow: +${d}, +${2 * d}, +${3 * d}, +${4 * d}, so next is +${5 * d}.`; trap = { label: `${s[4] + 4 * d}`, why: `That repeats the last jump (+${4 * d}). The jumps grow by ${d} each time.` } }
  else if (kind === 'alt') { const a = ri(2, 9), b = ri(20, 40), da = ri(2, 4), db = ri(1, 3); s = [a, b, a + da, b - db, a + 2 * da]; next = b - 2 * db; rule = `Two series take turns: ${a}, ${a + da}, ${a + 2 * da} (+${da}) and ${b}, ${b - db} (−${db}).`; trap = { label: `${a + 3 * da}`, why: `That continues the wrong series. The next spot belongs to the ${b}, ${b - db} series.` } }
  else if (kind === 'muladd') { const a = ri(2, 5), m = 2, c = pick([1, -1, 2]); s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] * m + c); next = s[4] * m + c; rule = `Each number is doubled, then ${c > 0 ? `${c} is added` : `${-c} is taken away`}.`; trap = { label: `${s[4] * 2}`, why: `Doubling alone misses the ${c > 0 ? '+' : '−'}${Math.abs(c)} after each step.` } }
  else { const a = ri(1, 5), b = ri(2, 7); s = [a, b]; for (let i = 2; i < 5; i++) s.push(s[i - 1] + s[i - 2]); next = s[4] + s[3]; rule = `Each number is the sum of the two before it: ${s[3]} + ${s[4]} = ${next}.`; trap = { label: `${s[4] + (s[4] - s[3])}`, why: `That adds the last jump again. Here each number is the two before it added together.` } }
  const last = s[4] - s[3]
  const easyWrong = [
    { label: `${s[4] + last}`, why: `That repeats the last jump. Check whether the jumps stay the same or change.` },
    { label: `${next + pick([1, 2])}`, why: `Close. Recheck the rule on each step, one at a time.` },
    { label: `${next - pick([1, 2, 3])}`, why: `Close. Write the jump between each pair of numbers first.` },
    { label: `${s[4] * 2}`, why: `Doubling only works if every step doubled. Look at the jumps.` },
  ]
  return makeQ({
    section: 'analytical', topic: 'series', level,
    text: `What comes next? ${s.join(', ')}, ___`,
    right: `${next}`,
    wrong: level === 1 ? easyWrong : [trap, { label: `${next + 1}`, why: `One off. Check the rule on every step, not just the last one.` }, { label: `${next - 1}`, why: `One off. Check the rule on every step, not just the last one.` }, ...easyWrong],
    explain: rule,
  })
}

// Original word pairs grouped by relationship.
const ANALOGY = {
  'is used by a': [['stethoscope', 'doctor'], ['gavel', 'judge'], ['ladle', 'cook'], ['chalk', 'teacher'], ['net', 'fisher'], ['wrench', 'mechanic'], ['easel', 'painter']],
  'is a place to keep': [['wallet', 'money'], ['vault', 'gold'], ['quiver', 'arrows'], ['garage', 'car'], ['cabinet', 'files'], ['granary', 'rice']],
  'is a young': [['puppy', 'dog'], ['kitten', 'cat'], ['calf', 'cow'], ['foal', 'horse'], ['chick', 'hen'], ['tadpole', 'frog']],
  'is part of a': [['petal', 'flower'], ['page', 'book'], ['wheel', 'bicycle'], ['key', 'keyboard'], ['branch', 'tree'], ['chapter', 'novel']],
  'is the opposite of': [['generous', 'stingy'], ['ancient', 'modern'], ['humble', 'proud'], ['scarce', 'plenty'], ['dim', 'bright'], ['timid', 'bold']],
}
function analogyQ(level = 1) {
  const rels = Object.keys(ANALOGY), rel = pick(rels)
  const [p1, p2, ...rest] = shuffle(ANALOGY[rel])
  const say = `Say the link as a sentence: a ${p1[0]} ${rel} ${p1[1]}. Then test it on each choice.`
  // level 1: wrong choices come from other relationships (easy to rule out).
  // level 2+: wrong choices fit the same relationship, just not with this word, so all feel right.
  const wrong = level === 1
    ? rels.filter((r) => r !== rel).map((r) => ({ label: pick(ANALOGY[r])[1], why: `${p2[0]} and that word don't share the link. ${say}` }))
    : rest.map((o) => ({ label: o[1], why: `Same kind of word, wrong match: a ${o[0]} ${rel} ${o[1]}, but a ${p2[0]} ${rel} ${p2[1]}.` }))
  return makeQ({
    section: 'analytical', topic: 'analogy', level,
    text: `${p1[0].toUpperCase()} is to ${p1[1].toUpperCase()} as ${p2[0].toUpperCase()} is to ___`,
    right: p2[1],
    wrong: shuffle(wrong),
    explain: `A ${p1[0]} ${rel} ${p1[1]}. A ${p2[0]} ${rel} ${p2[1]}.`,
  })
}

/* ---------- Verbal ---------- */
// Original sentences: [sentence, word, right meaning, wrong meanings]
const CONTEXT = [
  ['The clerk was so meticulous that she checked every form twice.', 'meticulous', 'very careful', ['very fast', 'very tired', 'very strict']],
  ['After the typhoon, food was scarce, so families shared what little they had.', 'scarce', 'hard to find', ['cheap', 'spoiled', 'plentiful']],
  ['The mayor gave a candid answer and admitted the project was late.', 'candid', 'honest', ['angry', 'short', 'clever']],
  ['The new rule is mandatory, so every employee must follow it.', 'mandatory', 'required', ['optional', 'temporary', 'unpopular']],
  ['His reply was so vague that nobody knew what he meant.', 'vague', 'unclear', ['rude', 'loud', 'brief']],
  ['The old bridge was fragile, so trucks were told to take another road.', 'fragile', 'easily broken', ['very long', 'newly painted', 'heavily used']],
  ['She was reluctant to speak at first, but later shared her idea.', 'reluctant', 'unwilling', ['excited', 'unable', 'proud']],
  ['The team worked in unison, lifting the table at the same moment.', 'in unison', 'together', ['slowly', 'carefully', 'alone']],
  ['The office will expedite the permit so it is ready tomorrow.', 'expedite', 'speed up', ['cancel', 'review', 'print']],
  ['Water is abundant in the rainy season, and the dams are full.', 'abundant', 'more than enough', ['dirty', 'missing', 'expensive']],
]
// Harder words, and wrong meanings that fit the mood of the sentence, so they tempt.
const CONTEXT_HARD = [
  ['The auditor called the report ambiguous because one sentence could be read in two ways.', 'ambiguous', 'open to more than one meaning', ['missing important facts', 'full of mistakes', 'written in a hurry']],
  ['The new chief was pragmatic: she chose the plan that would work, not the one that looked best.', 'pragmatic', 'practical', ['ambitious', 'careful', 'popular']],
  ['His apology seemed perfunctory, said quickly and without feeling.', 'perfunctory', 'done only as a routine', ['rude', 'sincere but short', 'nervous']],
  ['The two offices had a tacit agreement: no one wrote it down, but everyone followed it.', 'tacit', 'understood without being said', ['temporary', 'unfair', 'official']],
  ['The supervisor was lenient and let late staff make up the hours.', 'lenient', 'not strict', ['careless', 'busy', 'forgetful']],
  ['Supplies were depleted by Friday, so the office ordered more.', 'depleted', 'used up', ['delivered', 'counted', 'damaged']],
  ['The witness was adamant that she saw the car, and nothing changed her mind.', 'adamant', 'firm and unwilling to change', ['unsure', 'honest', 'angry']],
  ['The memo was concise: three lines that said everything needed.', 'concise', 'short but complete', ['incomplete', 'formal', 'unclear']],
]
function contextQ(level = 1) {
  const [s, w, right, wrong] = pick(level === 1 ? CONTEXT : CONTEXT_HARD)
  return makeQ({
    section: 'verbal', topic: 'context', level,
    text: `"${s}" What does "${w}" mean here?`,
    right,
    wrong: wrong.map((x) => ({ label: x, why: `"${x}" fits the mood, but swap it in: does the rest of the sentence prove it? The clue says otherwise.` })),
    explain: `The rest of the sentence is the clue. Swap "${right}" in and every part fits.`,
  })
}

const SV = [
  // [subject, singular?, why]
  ['Each of the clerks', true, '"Each" means one at a time, so the verb is singular.'],
  ['Neither the manager nor the clerks', false, 'With "neither…nor", the verb follows the nearer subject: "clerks", plural.'],
  ['Neither the clerks nor the manager', true, 'With "neither…nor", the verb follows the nearer subject: "manager", singular.'],
  ['The list of names', true, 'The subject is "list". "Of names" just describes it.'],
  ['The boxes on the shelf', false, 'The subject is "boxes", plural. "On the shelf" just describes them.'],
  ['Everyone in the office', true, '"Everyone" is treated as one group, singular.'],
  ['Ana and her brother', false, 'Two people joined by "and" make a plural subject.'],
  ['The team leader, along with the interns,', true, '"Along with the interns" is extra. The subject is "team leader", singular.'],
]
// [rest of sentence, singular verb, plural verb, wrong forms if singular, wrong forms if plural]
const VERBS = [
  ['ready for the meeting', 'is', 'are', ['are', 'were', 'are being'], ['is', 'was', 'is being']],
  ['finished the report', 'has', 'have', ['have', 'have already', 'were'], ['has', 'has already', 'was']],
  ['on weekends', 'works', 'work', ['work', 'do work', 'have worked'], ['works', 'does work', 'has worked']],
]
function agreementQ(level = 1) {
  const [subj, sing, why] = pick(SV), [rest, vs, vp, sx, px] = pick(VERBS)
  const right = sing ? vs : vp
  // level 1: one real trap plus verbs that don't fit the sentence. level 2+: every choice is a real form of the verb.
  const wrong = level === 1
    ? [{ label: sing ? vp : vs, why }, ...VERBS.filter((v) => v[1] !== vs).map((v) => ({ label: sing ? v[2] : v[1], why: `That verb doesn't fit the sentence, and it doesn't agree. ${why}` }))]
    : (sing ? sx : px).map((x) => ({ label: x, why: `"${x}" doesn't agree with the subject. ${why}` }))
  return makeQ({ section: 'verbal', topic: 'agreement', level, text: `${subj} ___ ${rest}.`, right, wrong, explain: why })
}

/* ---------- Clerical ---------- */
const FIRST = ['Maria', 'Jose', 'Andres', 'Liza', 'Ramon', 'Teresa', 'Carlo', 'Nena', 'Edgar', 'Rhea']
const LAST = ['Dela Cruz', 'Santos', 'Reyes', 'Bautista', 'Villanueva', 'Mendoza', 'Ramos', 'Aquino', 'Castillo', 'Navarro']
const STREET = ['Mabini St.', 'Rizal Ave.', 'Luna St.', 'Del Pilar St.', 'Bonifacio Rd.', 'Burgos St.']
const LOOK = { a: 'o', o: 'a', e: 'c', n: 'h', i: 'l', u: 'v', m: 'rn' }
const OPS = {
  digit: (s) => s.replace(/\d/, (d) => `${(+d + ri(1, 8)) % 10}`),
  vowel: (s) => { const i = s.search(/[aeiou]/); return i < 0 ? s : s.slice(0, i) + pick('aeiou'.replace(s[i], '').split('')) + s.slice(i + 1) },
  swap: (s) => { const m = s.match(/([a-z])([a-z])/); return m ? s.replace(m[0], m[2] + m[1]) : s },
  // subtle ones for higher levels
  digits: (s) => s.replace(/(\d)(\d)/, (m, x, y) => (x === y ? m : y + x)),
  look: (s) => { const idx = [...s].map((c, i) => (LOOK[c] ? i : -1)).filter((i) => i > 0); if (!idx.length) return s; const i = pick(idx); return s.slice(0, i) + LOOK[s[i]] + s.slice(i + 1) },
  dot: (s) => s.replace(/\.$/, ''),
}
function tweak(str, level) {
  const ops = level === 1 ? ['digit', 'vowel', 'swap'] : ['digits', 'look', 'dot', 'swap']
  for (let k = 0; k < 10; k++) { const out = OPS[pick(ops)](str); if (out !== str) return out }
  return str + '1'
}
function compareQ(level = 1) {
  const make = () => `${pick(FIRST)} ${pick(LAST)}, ${ri(level === 1 ? 10 : 1000, level === 1 ? 999 : 9999)} ${pick(STREET)}`
  const base = make()
  const variants = [tweak(base, level), tweak(base, level), tweak(base, level)]
  const count = ri(0, 3)
  const lines = [base, ...shuffle([...Array(count).fill(base), ...variants.slice(0, 3 - count)])]
  const same = lines.filter((l) => l === base).length - 1
  const tip = level === 1 ? 'Check one chunk at a time: name, then number, then street. Small swaps hide in the middle of words.' : 'Look for look-alike letters (rn and m, c and e), swapped digits, and missing periods. Point at each character.'
  return makeQ({
    section: 'clerical', topic: 'compare', level,
    text: `How many of the 3 lines below match the first line exactly?\n${lines[0]}\n1) ${lines[1]}\n2) ${lines[2]}\n3) ${lines[3]}`,
    right: `${same}`,
    // the most tempting wrong counts are next to the right one
    wrong: [same + 1, same - 1, same + 2, same - 2, 3, 0].filter((n) => n >= 0 && n <= 3 && n !== same).map((n) => ({ label: `${n}`, why: tip })),
    explain: `Compare piece by piece, left to right. ${same} line${same === 1 ? '' : 's'} match.`,
  })
}
// Last names that share their first letters, so you must read further in.
const NEAR = [['Santos', 'Santiago', 'Sanchez', 'Salazar', 'Samonte', 'Sandoval'], ['Manalo', 'Manalang', 'Mangubat', 'Manzano', 'Mangahas', 'Manuel'], ['Reyes', 'Reyna', 'Reynoso', 'Rey', 'Reynado'], ['Castro', 'Castillo', 'Casas', 'Casino', 'Castor']]
function fileQ(level = 1) {
  let names, tip
  if (level === 1) { names = shuffle(LAST).slice(0, 4).map((l) => `${l}, ${pick(FIRST)}`); tip = 'Look only at the first letter of each last name. If two match, go to the next letter.' }
  else {
    const ls = shuffle(pick(NEAR)).slice(0, level === 3 ? 3 : 4)
    const fs = shuffle(FIRST)
    names = ls.map((l, i) => `${l}, ${fs[i]}`)
    if (level === 3) names.push(`${ls[0]}, ${fs[4]}`) // same last name: the first name decides
    tip = level === 3 ? 'When last names match, the first name decides. A shorter name comes before a longer one that starts the same (Rey before Reyes).' : 'These start the same. Keep reading letter by letter until they differ. Nothing comes before something: Rey before Reyes.'
  }
  const sorted = [...names].sort((a, b) => a.localeCompare(b))
  const wantLast = level > 1 && Math.random() < 0.5
  const right = wantLast ? sorted[sorted.length - 1] : sorted[0]
  return makeQ({
    section: 'clerical', topic: 'filing', level,
    text: `File these A to Z by last name, then first name. Which one comes ${wantLast ? 'last' : 'first'}?\n${shuffle(names).join('\n')}`,
    right,
    wrong: (wantLast ? [...sorted].reverse() : sorted).slice(1).map((n) => ({ label: n, why: tip })),
    explain: `In order: ${sorted.join(' → ')}.`,
  })
}

/* ---------- General Info ---------- */
// Facts from the 1987 Constitution and RA 6713. Each: [question, answer, easy wrongs, hard wrongs, note]
const GI = [
  ['How long is the term of the President of the Philippines?', 'One 6-year term, no reelection', ['Two 4-year terms', 'One 4-year term', 'Two 6-year terms'], ['One 6-year term, can run again after a gap', 'One 6-year term, one reelection allowed', 'Two 3-year terms'], '1987 Constitution, Article VII: six years, not eligible for any reelection.'],
  ['How many senators does the Senate have?', '24', ['12', '18', '30'], ['12', '25', '26'], 'Article VI: 24 senators, elected at large. Only 12 are elected every 3 years, which is the trap.'],
  ['Which three bodies are the Constitutional Commissions?', 'CSC, COMELEC and COA', ['CSC, DILG and COA', 'COMELEC, Ombudsman and CHR', 'CSC, COMELEC and DBM'], ['CSC, COMELEC and CHR', 'CSC, COA and Ombudsman', 'COMELEC, COA and CHED'], 'Article IX: Civil Service Commission, Commission on Elections, Commission on Audit. CHR and the Ombudsman are created elsewhere in the Constitution.'],
  ['What is RA 6713 also called?', 'Code of Conduct and Ethical Standards for Public Officials and Employees', ['Anti-Red Tape Act', 'Local Government Code', 'Data Privacy Act'], ['Anti-Graft and Corrupt Practices Act', 'Ease of Doing Business Act', 'Civil Service Law'], 'RA 6713 (1989) sets norms of conduct like professionalism, justness and simple living. Anti-graft is RA 3019.'],
  ['Under RA 6713, how often do public employees file a SALN?', 'Every year', ['Every 3 years', 'Only when hired', 'Only when they resign'], ['Every 2 years', 'Every 6 months', 'Only when promoted'], 'SALN: Statement of Assets, Liabilities and Net Worth, filed every year.'],
  ['Which article of the 1987 Constitution is the Bill of Rights?', 'Article III', ['Article I', 'Article VI', 'Article IX'], ['Article II', 'Article IV', 'Article XIII'], 'Article III lists rights like due process and free speech. Article II is principles and state policies.'],
  ['Which agency leads national health policy?', 'DOH', ['DSWD', 'DOLE', 'DepEd'], ['PhilHealth', 'FDA', 'DSWD'], 'DOH, Department of Health. PhilHealth is the health insurer; FDA is under DOH.'],
  ['Which agency handles basic education, from kindergarten to senior high?', 'DepEd', ['CHED', 'TESDA', 'DOST'], ['CHED', 'TESDA', 'DILG'], 'DepEd, Department of Education. CHED is for colleges, TESDA for skills training.'],
  ['Which agency builds national roads and bridges?', 'DPWH', ['DOTr', 'DENR', 'DTI'], ['DOTr', 'DILG', 'NEDA'], 'DPWH, Department of Public Works and Highways. DOTr runs transport services.'],
  ['Which agency protects forests, rivers and the environment?', 'DENR', ['DA', 'DOE', 'DOT'], ['DA', 'DOE', 'BFAR'], 'DENR, Department of Environment and Natural Resources.'],
  ['Which agency looks after private-sector workers and labor rules?', 'DOLE', ['DTI', 'DSWD', 'DFA'], ['DTI', 'CSC', 'SSS'], 'DOLE, Department of Labor and Employment. CSC covers government workers.'],
  ['Which agency issues Philippine passports?', 'DFA', ['DOJ', 'DILG', 'PSA'], ['Bureau of Immigration', 'DOJ', 'PSA'], 'DFA, Department of Foreign Affairs. Immigration checks passports at the border but doesn\'t issue them.'],
  ['Who heads the Civil Service Commission?', 'A Chairperson, with two Commissioners', ['The Secretary of Labor', 'The Senate President', 'The Ombudsman'], ['A Chairperson, with four Commissioners', 'A Chairperson, with one Commissioner', 'Three Commissioners who take turns as head'], 'Article IX-B: a Chairman and two Commissioners.'],
  ['"Public office is a public trust" is found in which article?', 'Article XI, Accountability of Public Officers', ['Article VIII, Judicial Department', 'Article XIV, Education', 'Article I, National Territory'], ['Article IX, Constitutional Commissions', 'Article III, Bill of Rights', 'Article II, State Policies'], 'Article XI, Section 1.'],
]
function giQ(level = 1) {
  const [text, right, easy, hard, note] = pick(GI)
  return makeQ({ section: 'general', topic: 'facts', level, text, right, wrong: (level === 1 ? easy : hard).map((w) => ({ label: w, why: note })), explain: note })
}

export const TOPICS = {
  workrate: { section: 'numerical', name: 'Work problems', gen: workRateQ, lesson: true },
  percent: { section: 'numerical', name: 'Percent', gen: percentQ },
  fraction: { section: 'numerical', name: 'Fractions', gen: fractionQ },
  series: { section: 'analytical', name: 'Number series', gen: seriesQ },
  analogy: { section: 'analytical', name: 'Word analogy', gen: analogyQ },
  context: { section: 'verbal', name: 'Meaning from context', gen: contextQ },
  agreement: { section: 'verbal', name: 'Subject–verb agreement', gen: agreementQ },
  compare: { section: 'clerical', name: 'Spot the difference', gen: compareQ },
  filing: { section: 'clerical', name: 'Alphabetical filing', gen: fileQ },
  facts: { section: 'general', name: 'Constitution & agencies', gen: giQ },
}
export const topicsOf = (sec) => Object.keys(TOPICS).filter((k) => TOPICS[k].section === sec)
// levels: { topic: 1..3 } from the learner's progress
export const genFor = (topic, levels = {}) => TOPICS[topic].gen(levels[topic] || 1)
export const genSection = (sec, levels = {}) => genFor(pick(topicsOf(sec)), levels)
