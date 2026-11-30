import { FEELINGS, FEELING_BY_KEY, type FeelingKey } from './feelings'

export type Checkin = {
  id: string
  feeling: FeelingKey
  intensity: number // 1 to 5
  note: string | null
  createdAt: string // ISO
}

/* ---------- Dates (all in the device's local time) ---------- */

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}
export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night'
export function timeOfDay(d: Date): TimeOfDay {
  const h = d.getHours()
  if (h >= 5 && h < 12) return 'morning'
  if (h >= 12 && h < 17) return 'afternoon'
  if (h >= 17 && h < 22) return 'evening'
  return 'night'
}

/* ---------- Scoring ---------- */

/** Heavy feelings score negative, light ones positive, scaled by how strong it is. Range -5 to +5. */
export function score(c: Checkin): number {
  return FEELING_BY_KEY[c.feeling].valence * c.intensity
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

/* ---------- The week chart ---------- */

export type DayPoint = {
  key: string
  date: Date
  count: number
  avg: number | null
  dominant: FeelingKey | null
}

function mostCommon(items: Checkin[]): FeelingKey | null {
  const n = new Map<FeelingKey, number>()
  for (const c of items) n.set(c.feeling, (n.get(c.feeling) ?? 0) + 1)
  let best: FeelingKey | null = null
  let bestN = 0
  // Walk in a fixed order so ties always resolve the same way.
  for (const f of FEELINGS) {
    const k = n.get(f.key) ?? 0
    if (k > bestN) { best = f.key; bestN = k }
  }
  return best
}

/** The last 7 days, oldest first, ending today. */
export function weekSeries(items: Checkin[], now: Date = new Date()): DayPoint[] {
  const byDay = new Map<string, Checkin[]>()
  for (const c of items) {
    const k = dayKey(new Date(c.createdAt))
    byDay.set(k, [...(byDay.get(k) ?? []), c])
  }
  const today = startOfDay(now)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6)
    const key = dayKey(date)
    const list = byDay.get(key) ?? []
    return { key, date, count: list.length, avg: avg(list.map(score)), dominant: mostCommon(list) }
  })
}

/* ---------- Summary numbers ---------- */

export type Summary = {
  count7: number
  days7: number
  streak: number
  top: { feeling: FeelingKey; count: number } | null
  trend: 'lighter' | 'heavier' | 'steady' | null
}

function inRange(c: Checkin, from: Date, toExclusive: Date) {
  const t = new Date(c.createdAt).getTime()
  return t >= from.getTime() && t < toExclusive.getTime()
}

export function streakDays(items: Checkin[], now: Date = new Date()): number {
  const days = new Set(items.map((c) => dayKey(new Date(c.createdAt))))
  let d = startOfDay(now)
  // Today not checked in yet? The streak is still alive until the day is over.
  if (!days.has(dayKey(d))) d = addDays(d, -1)
  let n = 0
  while (days.has(dayKey(d))) { n++; d = addDays(d, -1) }
  return n
}

export function summarize(items: Checkin[], now: Date = new Date()): Summary {
  const today = startOfDay(now)
  const tomorrow = addDays(today, 1)
  const last = items.filter((c) => inRange(c, addDays(today, -6), tomorrow))
  const prev = items.filter((c) => inRange(c, addDays(today, -13), addDays(today, -6)))

  const counts = new Map<FeelingKey, number>()
  for (const c of last) counts.set(c.feeling, (counts.get(c.feeling) ?? 0) + 1)
  let top: Summary['top'] = null
  for (const f of FEELINGS) {
    const k = counts.get(f.key) ?? 0
    if (k > (top?.count ?? 0)) top = { feeling: f.key, count: k }
  }

  let trend: Summary['trend'] = null
  if (last.length >= 3 && prev.length >= 3) {
    const diff = (avg(last.map(score)) as number) - (avg(prev.map(score)) as number)
    trend = diff >= 0.75 ? 'lighter' : diff <= -0.75 ? 'heavier' : 'steady'
  }

  return {
    count7: last.length,
    days7: new Set(last.map((c) => dayKey(new Date(c.createdAt)))).size,
    streak: streakDays(items, now),
    top,
    trend,
  }
}

/** How often each feeling showed up in the last `days` days, most common first. */
export function feelingCounts(items: Checkin[], days = 30, now: Date = new Date()) {
  const today = startOfDay(now)
  const from = addDays(today, -(days - 1))
  const recent = items.filter((c) => inRange(c, from, addDays(today, 1)))
  return FEELINGS.map((f) => ({ feeling: f.key, count: recent.filter((c) => c.feeling === f.key).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
}

/* ---------- Plain-language observations ----------
   Rules, not AI. Each one needs enough data to mean something, and is worded as
   a tendency, never a diagnosis. */

export type Insight = { id: string; text: string; basis: string }

const MIN_TOTAL = 14
const GAP = 1.25 // how far from your own average before we mention it

export function insights(items: Checkin[], now: Date = new Date()): Insight[] {
  const out: Insight[] = []
  const total = items.length
  const basis = `Based on ${total} check-ins.`

  const streak = streakDays(items, now)
  if (streak >= 3) out.push({ id: 'streak', text: `${streak} days in a row. Showing up counts.`, basis: '' })

  if (total >= MIN_TOTAL) {
    const overall = avg(items.map(score)) as number

    const byWeekday = WEEKDAYS.map((name, i) => {
      const xs = items.filter((c) => new Date(c.createdAt).getDay() === i).map(score)
      return { name, n: xs.length, avg: avg(xs) }
    }).filter((d) => d.n >= 3 && d.avg !== null) as { name: string; n: number; avg: number }[]

    if (byWeekday.length) {
      const low = byWeekday.reduce((a, b) => (b.avg < a.avg ? b : a))
      const high = byWeekday.reduce((a, b) => (b.avg > a.avg ? b : a))
      if (overall - low.avg >= GAP) out.push({ id: 'weekday-low', text: `${low.name}s tend to feel heavier for you. Worth planning something gentle.`, basis })
      else if (high.avg - overall >= GAP) out.push({ id: 'weekday-high', text: `${high.name}s tend to feel lighter for you.`, basis })
    }

    const buckets: TimeOfDay[] = ['morning', 'afternoon', 'evening', 'night']
    const byTime = buckets.map((name) => {
      const xs = items.filter((c) => timeOfDay(new Date(c.createdAt)) === name).map(score)
      return { name, n: xs.length, avg: avg(xs) }
    }).filter((d) => d.n >= 4 && d.avg !== null) as { name: TimeOfDay; n: number; avg: number }[]

    if (byTime.length >= 2) {
      const low = byTime.reduce((a, b) => (b.avg < a.avg ? b : a))
      if (overall - low.avg >= GAP) {
        const label = low.name === 'night' ? 'Late at night' : `${low.name[0].toUpperCase()}${low.name.slice(1)}s`
        out.push({ id: 'time-low', text: `${label} tend to feel heavier. It might help to wind down earlier or check in then.`, basis })
      }
    }
  }
  return out
}
