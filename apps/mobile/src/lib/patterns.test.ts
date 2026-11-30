import assert from 'node:assert/strict'
import { dayKey, feelingCounts, insights, score, streakDays, summarize, weekSeries, type Checkin } from './patterns'
import type { FeelingKey } from './feelings'

// "Now" is a Wednesday afternoon, local time.
const NOW = new Date(2026, 10, 25, 15, 0) // 25 Nov 2026
let id = 0
const mk = (daysAgo: number, hour: number, feeling: FeelingKey, intensity: number): Checkin => ({
  id: String(id++), feeling, intensity, note: null,
  createdAt: new Date(2026, 10, 25 - daysAgo, hour, 30).toISOString(),
})

// scoring
assert.equal(score(mk(0, 9, 'overwhelmed', 4)), -4)
assert.equal(score(mk(0, 9, 'hopeful', 3)), 3)
assert.equal(score(mk(0, 9, 'okay', 5)), 0)

// week series: 7 days, oldest first, ends today
const week = weekSeries([mk(0, 9, 'calm', 4), mk(0, 20, 'anxious', 2), mk(6, 8, 'sad', 3), mk(7, 8, 'sad', 3)], NOW)
assert.equal(week.length, 7)
assert.equal(week[6].key, dayKey(NOW))
assert.equal(week[6].count, 2)
assert.equal(week[6].avg, (4 + -2) / 2)
assert.equal(week[0].count, 1) // 6 days ago is in; 7 days ago is out
assert.equal(week[3].avg, null)
assert.equal(week[6].dominant, 'anxious') // tie (calm 1, anxious 1): fixed order, anxious comes first

// streaks
assert.equal(streakDays([], NOW), 0)
assert.equal(streakDays([mk(0, 9, 'calm', 1), mk(1, 9, 'calm', 1), mk(2, 9, 'calm', 1)], NOW), 3)
assert.equal(streakDays([mk(1, 9, 'calm', 1), mk(2, 9, 'calm', 1)], NOW), 2, 'streak survives until today is over')
assert.equal(streakDays([mk(2, 9, 'calm', 1), mk(3, 9, 'calm', 1)], NOW), 0, 'missed yesterday: streak is over')
assert.equal(streakDays([mk(0, 9, 'calm', 1), mk(0, 12, 'calm', 1), mk(2, 9, 'calm', 1)], NOW), 1, 'two on one day count once')

// summary and trend
const heavy = [0, 1, 2].map((d) => mk(d, 10, 'anxious', 4)) // this week: -4
const light = [8, 9, 10].map((d) => mk(d, 10, 'calm', 4)) // last week: +4
let s = summarize([...heavy, ...light], NOW)
assert.equal(s.count7, 3); assert.equal(s.days7, 3); assert.equal(s.trend, 'heavier')
assert.deepEqual(s.top, { feeling: 'anxious', count: 3 })
s = summarize([...light.map((c, i) => mk(i, 10, 'calm', 4)), ...heavy.map((c, i) => mk(8 + i, 10, 'anxious', 4))], NOW)
assert.equal(s.trend, 'lighter')
assert.equal(summarize([mk(0, 9, 'calm', 3)], NOW).trend, null, 'too little data: no trend')
assert.equal(summarize([...heavy, ...[8, 9, 10].map((d) => mk(d, 10, 'anxious', 4))], NOW).trend, 'steady')

// feeling counts (30 days)
const fc = feelingCounts([mk(0, 9, "calm", 1), mk(1, 9, "calm", 1), mk(2, 9, "sad", 1), mk(31, 9, "okay", 1)], 30, NOW)
assert.deepEqual(fc, [{ feeling: 'calm', count: 2 }, { feeling: 'sad', count: 1 }])

// insights: nothing with too little data
assert.deepEqual(insights([mk(0, 9, 'calm', 3)], NOW), [])
// Sundays heavy: 28 days of mostly light check-ins, Sundays (2 Nov... ) heavy
const many: Checkin[] = []
for (let d = 0; d < 28; d++) {
  const date = new Date(2026, 10, 25 - d)
  many.push(date.getDay() === 0 ? mk(d, 10, 'overwhelmed', 4) : mk(d, 10, 'calm', 3))
}
const ins = insights(many, NOW)
assert.ok(ins.some((i) => i.id === 'weekday-low' && i.text.startsWith('Sundays')), JSON.stringify(ins))
assert.ok(ins.every((i) => i.id === 'streak' || i.basis.includes('28')))
// evenings heavy
const eve: Checkin[] = []
for (let d = 0; d < 20; d++) { eve.push(mk(d, 9, 'calm', 4)); eve.push(mk(d, 20, 'anxious', 4)) }
assert.ok(insights(eve, NOW).some((i) => i.id === 'time-low' && i.text.startsWith('Evenings')))
// no false positives when everything is the same
const flat = Array.from({ length: 20 }, (_, d) => mk(d, 10, 'okay', 3))
assert.ok(!insights(flat, NOW).some((i) => i.id !== 'streak'))

console.log('patterns: all checks passed')
