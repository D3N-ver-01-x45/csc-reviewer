// Adaptive difficulty, one level (1 to 3) per topic.
// Up a level: the last 4 answers in a topic were all right and quick (under 25 s each).
// Down a level: 2 of the last 3 were wrong. History resets after each change.
export const FAST_MS = 25000
export const MAX_LEVEL = 3

export function adapt(level = 1, hist = [], ok, ms) {
  const h = [...hist, { ok, fast: ok && ms != null && ms < FAST_MS }].slice(-6)
  const last4 = h.slice(-4), last3 = h.slice(-3)
  if (level < MAX_LEVEL && last4.length === 4 && last4.every((x) => x.fast)) return { level: level + 1, hist: [], change: 1 }
  if (level > 1 && last3.filter((x) => !x.ok).length >= 2) return { level: level - 1, hist: [], change: -1 }
  return { level, hist: h, change: 0 }
}
