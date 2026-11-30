import { useState } from 'react'
import { View } from 'react-native'
import { Bar, WeekChart } from '@/components/feeling-ui'
import { Card, Screen, T } from '@/components/ui'
import { FEELING_BY_KEY } from '@/lib/feelings'
import { feelingCounts, insights, summarize, weekSeries } from '@/lib/patterns'
import { useSession } from '@/lib/session'
import { fonts, onTone, radius, space, tones } from '@/theme/tokens'
import { useTheme } from '@/theme/useTheme'

const TREND_TEXT = {
  lighter: 'A bit lighter than last week.',
  heavier: 'A bit heavier than last week. Be kind to yourself.',
  steady: 'About the same as last week.',
} as const

function Stat({ value, label }: { value: string; label: string }) {
  const { c } = useTheme()
  return (
    <View style={{ flex: 1 }}>
      <T variant="h1">{value}</T>
      <T variant="small" color={c.ink3}>{label}</T>
    </View>
  )
}

export default function Patterns() {
  const { c } = useTheme()
  const { items } = useSession()
  const [w, setW] = useState(0)
  const week = weekSeries(items)
  const sum = summarize(items)
  const notes = insights(items)
  const counts = feelingCounts(items, 30)
  const max = counts[0]?.count ?? 1

  return (
    <Screen>
      <T variant="display">Patterns</T>
      <T variant="lead" color={c.ink2} style={{ marginTop: space.sm }}>
        How the last week has felt.
      </T>

      <Card style={{ marginTop: space.lg, paddingHorizontal: space.md }}>
        <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          <WeekChart days={week} width={w} />
        </View>
        {sum.count7 === 0 && (
          <T variant="small" color={c.ink3} style={{ textAlign: 'center', paddingBottom: space.sm }}>
            Nothing this week yet. Check in on the Today tab.
          </T>
        )}
      </Card>

      <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.lg, paddingHorizontal: space.xs }}>
        <Stat value={String(sum.count7)} label="check-ins" />
        <Stat value={`${sum.days7}/7`} label="days" />
        <Stat value={String(sum.streak)} label={sum.streak === 1 ? 'day streak' : 'day streak'} />
      </View>

      {sum.trend && (
        <T variant="lead" style={{ marginTop: space.lg }}>
          {TREND_TEXT[sum.trend]}
        </T>
      )}

      {sum.top && (
        <View style={{ marginTop: space.lg, borderRadius: radius.lg, padding: space.lg, backgroundColor: tones[FEELING_BY_KEY[sum.top.feeling].tone] }}>
          <T variant="label" color={onTone} style={{ opacity: 0.75 }}>Felt most this week</T>
          <T variant="h1" color={onTone} style={{ marginTop: space.xs }}>
            {FEELING_BY_KEY[sum.top.feeling].label}
          </T>
          <T variant="body" color={onTone} style={{ fontFamily: fonts.sansMedium }}>
            {sum.top.count} {sum.top.count === 1 ? 'time' : 'times'}
          </T>
        </View>
      )}

      <T variant="h2" style={{ marginTop: space.xl }}>Noticed</T>
      {notes.length ? (
        <View style={{ marginTop: space.md, gap: space.sm }}>
          {notes.map((n) => (
            <Card key={n.id} style={{ padding: space.md }}>
              <T variant="lead">{n.text}</T>
              {!!n.basis && <T variant="small" color={c.ink3} style={{ marginTop: space.xs }}>{n.basis}</T>}
            </Card>
          ))}
        </View>
      ) : (
        <T variant="body" color={c.ink2} style={{ marginTop: space.sm }}>
          {items.length < 14
            ? 'Eunoia starts pointing things out after about two weeks of check-ins. For now, just keep noting how you feel. There’s no rush.'
            : 'Nothing stands out right now, and that’s fine. If something does, it’ll show up here.'}
        </T>
      )}

      {counts.length > 0 && (
        <>
          <T variant="h2" style={{ marginTop: space.xl }}>Last 30 days</T>
          <View style={{ marginTop: space.md, gap: space.md }}>
            {counts.map((x) => (
              <View key={x.feeling}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <T variant="body">{FEELING_BY_KEY[x.feeling].label}</T>
                  <T variant="body" color={c.ink3}>{x.count}</T>
                </View>
                <Bar ratio={x.count / max} color={tones[FEELING_BY_KEY[x.feeling].tone]} />
              </View>
            ))}
          </View>
        </>
      )}
    </Screen>
  )
}
