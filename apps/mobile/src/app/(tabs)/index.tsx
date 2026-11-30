import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, RefreshControl, View } from 'react-native'
import { FeelingTile, IntensityDots } from '@/components/feeling-ui'
import { Card, Dot, Screen, T } from '@/components/ui'
import { confirmAsync, notify } from '@/lib/dialog'
import { FEELINGS, FEELING_BY_KEY } from '@/lib/feelings'
import { dayKey } from '@/lib/patterns'
import { useSession } from '@/lib/session'
import { space, tones } from '@/theme/tokens'
import { useTheme } from '@/theme/useTheme'

function greeting(d: Date) {
  const h = d.getHours()
  if (h < 5) return 'Still up?'
  if (h < 12) return 'Good morning.'
  if (h < 18) return 'Good afternoon.'
  return 'Good evening.'
}

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

export default function Today() {
  const { c } = useTheme()
  const { items, refresh, remove, loadError } = useSession()
  const [refreshing, setRefreshing] = useState(false)
  const now = new Date()
  const today = dayKey(now)
  const todays = items.filter((i) => dayKey(new Date(i.createdAt)) === today)

  const onRefresh = async () => {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }

  const askRemove = async (id: string) => {
    const yes = await confirmAsync({ title: 'Remove this check-in?', confirmLabel: 'Remove', destructive: true })
    if (!yes) return
    try { await remove(id) } catch { notify('Couldn’t remove it', 'Please try again.') }
  }

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.accent} />}>
      <T variant="label" color={c.ink3}>
        {now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
      </T>
      <T variant="display" style={{ marginTop: space.sm }}>
        {greeting(now)}
      </T>
      <T variant="lead" color={c.ink2} style={{ marginTop: space.sm }}>
        How are you feeling right now?
      </T>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.lg }}>
        {FEELINGS.map((f, i) => (
          <FeelingTile
            key={f.key}
            feeling={f}
            wide={i === FEELINGS.length - 1 && FEELINGS.length % 2 === 1}
            onPress={() => router.push({ pathname: '/checkin', params: { feeling: f.key } })}
          />
        ))}
      </View>

      {loadError && (
        <Card style={{ marginTop: space.lg }}>
          <T variant="small" color={c.danger}>
            Couldn’t load your check-ins. Pull down to try again.
          </T>
        </Card>
      )}

      <T variant="h2" style={{ marginTop: space.xl }}>
        Today
      </T>

      {todays.length === 0 ? (
        <T variant="body" color={c.ink2} style={{ marginTop: space.sm }}>
          Nothing yet. Pick a feeling whenever you’re ready.
        </T>
      ) : (
        <View style={{ marginTop: space.md, gap: space.sm }}>
          {todays.map((i) => {
            const f = FEELING_BY_KEY[i.feeling]
            return (
              <Card key={i.id} style={{ padding: space.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                  <Dot color={tones[f.tone]} size={16} />
                  <T variant="h3" style={{ flex: 1 }}>
                    {f.label}
                  </T>
                  <T variant="small" color={c.ink3}>
                    {timeLabel(i.createdAt)}
                  </T>
                </View>
                <View style={{ marginTop: space.sm }}>
                  <IntensityDots n={i.intensity} color={c.ink} />
                </View>
                {!!i.note && (
                  <T variant="body" color={c.ink2} style={{ marginTop: space.sm }} numberOfLines={3}>
                    {i.note}
                  </T>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${f.label} check-in from ${timeLabel(i.createdAt)}`}
                  onPress={() => void askRemove(i.id)}
                  hitSlop={8}
                  style={{ alignSelf: 'flex-start', marginTop: space.sm, paddingVertical: 6 }}
                >
                  <T variant="small" color={c.ink3} style={{ textDecorationLine: 'underline' }}>
                    Remove
                  </T>
                </Pressable>
              </Card>
            )
          })}
        </View>
      )}
    </Screen>
  )
}
