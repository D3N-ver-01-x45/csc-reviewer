export const gcd = (x, y) => (y ? gcd(y, x % y) : x)
export const lcm = (x, y) => (x * y) / gcd(x, y)
export const ri = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1))
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
export const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
// mixed number text: 7/3 -> "2 1/3"
export const frac = (n, d) => {
  const g = gcd(n, d)
  n /= g
  d /= g
  const w = Math.floor(n / d), r = n % d
  return r ? (w ? `${w} ${r}/${d}` : `${r}/${d}`) : `${w}`
}
// Build a question: the right answer plus wrong ones that each carry a "why".
// Drops wrong choices whose label repeats one already used, then keeps 4.
// Wrong choices are listed most-tempting first; the first 3 distinct ones are used.
export function makeQ({ section, topic, level = 1, text, right, wrong, explain, replay, show }) {
  const seen = new Set([right])
  const ws = []
  for (const w of wrong) if (!seen.has(w.label)) { seen.add(w.label); ws.push(w) }
  const choices = shuffle([{ label: right, ok: true }, ...ws.slice(0, 3)])
  return { id: Math.random().toString(36).slice(2), section, topic, level, text, choices, explain, replay, show }
}

// "₱1,250.50", "3 1/3 hours", "5/12" -> number
export function num(label) {
  const s = String(label).replace(/[₱,]/g, '')
  const m = s.match(/^\s*(-?\d+(?:\.\d+)?)(?:\s+(\d+)\/(\d+)|\/(\d+))?/)
  if (!m) return NaN
  if (m[4]) return +m[1] / +m[4]
  return +m[1] + (m[2] ? +m[2] / +m[3] : 0)
}
