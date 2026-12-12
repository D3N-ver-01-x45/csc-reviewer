// Original question generators. Numbers and wording change every time, so learners
// practice the idea instead of memorizing an answer. Nothing here is copied from a
// reviewer book or a past exam.
import { ri, pick, shuffle, frac, makeQ } from './util.js'
import { workRateQ } from './workrate.js'

export const SECTIONS = {
  numerical: { name: 'Numerical', blurb: 'Work problems, percent, fractions', color: 'var(--s-num)', icon: 'calc' },
  analytical: { name: 'Analytical', blurb: 'Number series, analogy, logic', color: 'var(--s-ana)', icon: 'nodes' },
  verbal: { name: 'Verbal', blurb: 'Word meaning, grammar', color: 'var(--s-ver)', icon: 'text' },
  clerical: { name: 'Clerical', blurb: 'Filing, spotting differences', color: 'var(--s-cle)', icon: 'clip' },
  general: { name: 'General Info', blurb: 'Constitution, agencies, RA 6713', color: 'var(--s-gen)', icon: 'bank' },
}

/* ---------- Numerical ---------- */
function percentQ() {
  const pct = pick([5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75])
  const base = ri(2, 30) * pick([10, 20, 40])
  const ans = (pct * base) / 100
  const who = pick(['A barangay', 'A school', 'An office', 'A cooperative'])
  const thing = pick([['budget of', 'pesos', 'goes to supplies'], ['staff of', 'people', 'work from home'], ['batch of', 'forms', 'have errors']])
  const n = (v) => (Number.isInteger(v) ? v : +v.toFixed(2))
  return makeQ({
    section: 'numerical', topic: 'percent',
    text: `${who} has a ${thing[0]} ${base} ${thing[1]}. ${pct}% of it ${thing[2]}. How many ${thing[1]} is that?`,
    right: `${n(ans)}`,
    wrong: [
      { label: `${n(base / pct)}`, why: `Dividing by the percent flips the idea. ${pct}% means ${pct} out of every 100.` },
      { label: `${n(base - ans)}`, why: `That is the part that is left over, not the ${pct}%.` },
      { label: `${n(ans * 10)}`, why: `The decimal point slipped. ${pct}% is ${pct / 100} of the whole.` },
      { label: `${n(base + ans)}`, why: `That adds the share on top of the whole. The question asks for the share only.` },
    ],
    explain: `${pct}% = ${pct} out of 100. ${base} ÷ 100 × ${pct} = ${n(ans)}.`,
  })
}

function fractionQ() {
  const d1 = pick([2, 3, 4, 5, 6]), d2 = pick([2, 3, 4, 6, 8].filter((d) => d !== d1))
  const n1 = ri(1, d1 - 1), n2 = ri(1, d2 - 1)
  const L = d1 * d2
  const sum = n1 * d2 + n2 * d1
  return makeQ({
    section: 'numerical', topic: 'fraction',
    text: `Rosa reads ${n1}/${d1} of a report in the morning and ${n2}/${d2} of it after lunch. What part of the report has she read?`,
    right: frac(sum, L),
    wrong: [
      { label: `${n1 + n2}/${d1 + d2}`, why: `Adding tops and bottoms separately doesn't work. Cut both into the same size pieces first.` },
      { label: frac(n1 * n2, L), why: `That multiplies the parts. Reading more adds to what she has read.` },
      { label: `${n1 + n2}/${Math.max(d1, d2)}`, why: `The pieces are different sizes. Change both to ${L}ths before adding.` },
    ],
    explain: `Make the pieces the same size: ${n1}/${d1} = ${n1 * d2}/${L}, ${n2}/${d2} = ${n2 * d1}/${L}. Add: ${sum}/${L} = ${frac(sum, L)}.`,
  })
}

/* ---------- Analytical ---------- */
function seriesQ() {
  const kind = pick(['add', 'mul', 'grow', 'alt'])
  let s, next, rule
  if (kind === 'add') { const a = ri(2, 30), d = ri(2, 9) * pick([1, -1]); s = [0, 1, 2, 3, 4].map((i) => a + 50 * (d < 0) + d * i); next = s[4] + d; rule = `Each number ${d > 0 ? 'adds' : 'takes away'} ${Math.abs(d)}.` }
  else if (kind === 'mul') { const a = ri(1, 5), r = pick([2, 3]); s = [0, 1, 2, 3, 4].map((i) => a * r ** i); next = s[4] * r; rule = `Each number is ${r} times the one before.` }
  else if (kind === 'grow') { const a = ri(1, 10), d = ri(1, 3); s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] + d * i); next = s[4] + d * 5; rule = `The jumps grow: +${d}, +${2 * d}, +${3 * d}, +${4 * d}, so next is +${5 * d}.` }
  else { const a = ri(2, 9), b = ri(20, 40), da = ri(2, 4), db = ri(1, 3); s = [a, b, a + da, b - db, a + 2 * da]; next = b - 2 * db; rule = `Two series take turns: ${a}, ${a + da}, ${a + 2 * da} (+${da}) and ${b}, ${b - db} (−${db}).` }
  const last = s[4] - s[3]
  return makeQ({
    section: 'analytical', topic: 'series',
    text: `What comes next? ${s.join(', ')}, ___`,
    right: `${next}`,
    wrong: [
      { label: `${s[4] + last}`, why: `That repeats the last jump. Check whether the jumps stay the same or change.` },
      { label: `${next + pick([1, 2])}`, why: `Close. Recheck the rule on each step, one at a time.` },
      { label: `${next - pick([1, 2, 3])}`, why: `Close. Write the jump between each pair of numbers first.` },
      { label: `${s[4] * 2}`, why: `Doubling only works if every step doubled. Look at the jumps.` },
    ],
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
function analogyQ() {
  const rels = Object.keys(ANALOGY), rel = pick(rels)
  const [p1, p2] = shuffle(ANALOGY[rel]).slice(0, 2)
  const others = rels.filter((r) => r !== rel).map((r) => pick(ANALOGY[r]))
  return makeQ({
    section: 'analytical', topic: 'analogy',
    text: `${p1[0].toUpperCase()} is to ${p1[1].toUpperCase()} as ${p2[0].toUpperCase()} is to ___`,
    right: p2[1],
    wrong: others.slice(0, 3).map((o) => ({ label: o[1], why: `${p2[0]} and ${o[1]} don't share the link "${p1[0]} ${rel} ${p1[1]}". Say the link as a sentence, then test it.` })),
    explain: `Say it as a sentence: a ${p1[0]} ${rel} ${p1[1]}. A ${p2[0]} ${rel} ${p2[1]}.`,
  })
}

/* ---------- Verbal ---------- */
// Original sentences: [sentence with ___ marker word, right meaning, wrong meanings]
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
function contextQ() {
  const [s, w, right, wrong] = pick(CONTEXT)
  return makeQ({
    section: 'verbal', topic: 'context',
    text: `"${s}" What does "${w}" mean here?`,
    right,
    wrong: wrong.map((x) => ({ label: x, why: `Swap "${x}" into the sentence. Does the rest of the sentence still make sense?` })),
    explain: `The rest of the sentence is the clue. Swap "${right}" in and it fits.`,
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
const VERBS = [['is', 'are', 'ready for the meeting'], ['has', 'have', 'finished the report'], ['works', 'work', 'on weekends'], ['was', 'were', 'late this morning']]
function agreementQ() {
  const [subj, sing, why] = pick(SV), [vs, vp, rest] = pick(VERBS)
  const right = sing ? vs : vp, other = sing ? vp : vs
  const extra = VERBS.filter((v) => v[0] !== vs).map((v) => (sing ? v[1] : v[0]))
  return makeQ({
    section: 'verbal', topic: 'agreement',
    text: `${subj} ___ ${rest}.`,
    right,
    wrong: [
      { label: other, why },
      { label: extra[0], why: `That verb doesn't fit the meaning of the sentence, and it doesn't agree. ${why}` },
      { label: extra[1], why: `That verb doesn't fit the meaning of the sentence, and it doesn't agree. ${why}` },
    ],
    explain: why,
  })
}

/* ---------- Clerical ---------- */
const FIRST = ['Maria', 'Jose', 'Andres', 'Liza', 'Ramon', 'Teresa', 'Carlo', 'Nena', 'Edgar', 'Rhea']
const LAST = ['Dela Cruz', 'Santos', 'Reyes', 'Bautista', 'Villanueva', 'Mendoza', 'Ramos', 'Aquino', 'Castillo', 'Navarro']
const STREET = ['Mabini St.', 'Rizal Ave.', 'Luna St.', 'Del Pilar St.', 'Bonifacio Rd.', 'Burgos St.']
function tweak(str) {
  const ops = [
    (s) => s.replace(/\d/, (d) => `${(+d + ri(1, 8)) % 10}`),
    (s) => { const i = s.search(/[aeiou]/); return i < 0 ? s + 's' : s.slice(0, i) + pick('aeiou'.replace(s[i], '').split('')) + s.slice(i + 1) },
    (s) => { const m = s.match(/([a-z])([a-z])/); return m ? s.replace(m[0], m[2] + m[1]) : s + '.' },
  ]
  for (let k = 0; k < 6; k++) { const out = pick(ops)(str); if (out !== str) return out }
  return str + '1'
}
function compareQ() {
  const make = () => `${pick(FIRST)} ${pick(LAST)}, ${ri(10, 999)} ${pick(STREET)}`
  const base = make()
  const variants = [base, tweak(base), tweak(base), tweak(base)]
  const count = ri(0, 3) // how many lines are exact copies after the original
  const lines = [base, ...shuffle([...Array(count).fill(base), ...variants.slice(1, 4 - count)])]
  const same = lines.filter((l) => l === base).length - 1
  return makeQ({
    section: 'clerical', topic: 'compare',
    text: `How many of the 3 lines below match the first line exactly?\n${lines[0]}\n1) ${lines[1]}\n2) ${lines[2]}\n3) ${lines[3]}`,
    right: `${same}`,
    wrong: [0, 1, 2, 3].filter((n) => n !== same).map((n) => ({ label: `${n}`, why: `Check one chunk at a time: name, then number, then street. Small swaps hide in the middle of words.` })),
    explain: `Compare piece by piece, left to right. ${same} line${same === 1 ? '' : 's'} match.`,
  })
}
function fileQ() {
  const names = shuffle(LAST).slice(0, 4).map((l) => `${l}, ${pick(FIRST)}`)
  const sorted = [...names].sort((a, b) => a.localeCompare(b))
  return makeQ({
    section: 'clerical', topic: 'filing',
    text: `File these by last name, A to Z. Which one comes first?\n${names.join('\n')}`,
    right: sorted[0],
    wrong: sorted.slice(1).map((n) => ({ label: n, why: `Look only at the first letter of each last name. If two match, go to the next letter.` })),
    explain: `By last name: ${sorted.map((n) => n.split(',')[0]).join(' → ')}.`,
  })
}

/* ---------- General Info ---------- */
// Facts checked against the 1987 Constitution and RA 6713. Each: [question, answer, wrong answers, note]
const GI = [
  ['How long is the term of the President of the Philippines?', 'One 6-year term, no reelection', ['Two 4-year terms', 'One 4-year term', 'Two 6-year terms'], '1987 Constitution, Article VII: six years, not eligible for reelection.'],
  ['How many senators does the Senate have?', '24', ['12', '18', '30'], 'Article VI: 24 senators, elected at large.'],
  ['Which three bodies are the Constitutional Commissions?', 'CSC, COMELEC and COA', ['CSC, DILG and COA', 'COMELEC, Ombudsman and CHR', 'CSC, COMELEC and DBM'], 'Article IX: Civil Service Commission, Commission on Elections, Commission on Audit.'],
  ['What is RA 6713 also called?', 'Code of Conduct and Ethical Standards for Public Officials and Employees', ['Anti-Red Tape Act', 'Local Government Code', 'Data Privacy Act'], 'RA 6713 (1989) sets norms of conduct like professionalism, justness and simple living.'],
  ['Under RA 6713, how often do public employees file a SALN?', 'Every year', ['Every 3 years', 'Only when hired', 'Only when they resign'], 'SALN: Statement of Assets, Liabilities and Net Worth, filed yearly.'],
  ['Which article of the 1987 Constitution is the Bill of Rights?', 'Article III', ['Article I', 'Article VI', 'Article IX'], 'Article III lists rights like due process and free speech.'],
  ['Which agency leads national health policy?', 'DOH', ['DSWD', 'DOLE', 'DepEd'], 'DOH, Department of Health.'],
  ['Which agency handles basic education, from kindergarten to senior high?', 'DepEd', ['CHED', 'TESDA', 'DOST'], 'DepEd, Department of Education.'],
  ['Which agency builds national roads and bridges?', 'DPWH', ['DOTr', 'DENR', 'DTI'], 'DPWH, Department of Public Works and Highways.'],
  ['Which agency protects forests, rivers and the environment?', 'DENR', ['DA', 'DOE', 'DOT'], 'DENR, Department of Environment and Natural Resources.'],
  ['Which agency looks after workers and labor rules?', 'DOLE', ['DTI', 'DSWD', 'DFA'], 'DOLE, Department of Labor and Employment.'],
  ['Which agency issues Philippine passports?', 'DFA', ['DOJ', 'DILG', 'PSA'], 'DFA, Department of Foreign Affairs.'],
  ['Who heads the Civil Service Commission?', 'A Chairperson, with two Commissioners', ['The Secretary of Labor', 'The Senate President', 'The Ombudsman'], 'Article IX-B: a Chairman and two Commissioners.'],
  ['"Public office is a public trust" is found in which article?', 'Article XI, Accountability of Public Officers', ['Article II, State Policies', 'Article VIII, Judicial Department', 'Article XIV, Education'], 'Article XI, Section 1.'],
]
function giQ() {
  const [text, right, wrong, note] = pick(GI)
  return makeQ({ section: 'general', topic: 'facts', text, right, wrong: wrong.map((w) => ({ label: w, why: note })), explain: note })
}

export const TOPICS = {
  workrate: { section: 'numerical', name: 'Work problems', gen: workRateQ, lesson: true },
  percent: { section: 'numerical', name: 'Percent', gen: percentQ },
  fraction: { section: 'numerical', name: 'Adding fractions', gen: fractionQ },
  series: { section: 'analytical', name: 'Number series', gen: seriesQ },
  analogy: { section: 'analytical', name: 'Word analogy', gen: analogyQ },
  context: { section: 'verbal', name: 'Meaning from context', gen: contextQ },
  agreement: { section: 'verbal', name: 'Subject–verb agreement', gen: agreementQ },
  compare: { section: 'clerical', name: 'Spot the difference', gen: compareQ },
  filing: { section: 'clerical', name: 'Alphabetical filing', gen: fileQ },
  facts: { section: 'general', name: 'Constitution & agencies', gen: giQ },
}
export const topicsOf = (sec) => Object.keys(TOPICS).filter((k) => TOPICS[k].section === sec)
export const genFor = (topic) => TOPICS[topic].gen()
export const genSection = (sec) => genFor(pick(topicsOf(sec)))
