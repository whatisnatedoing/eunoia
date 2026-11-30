import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native'
import { IntensityPicker } from '@/components/feeling-ui'
import { Button, Screen, T } from '@/components/ui'
import { notify } from '@/lib/dialog'
import { FEELING_BY_KEY, isFeelingKey, type FeelingKey } from '@/lib/feelings'
import { useSession } from '@/lib/session'
import { fonts, onTone, radius, space, tones } from '@/theme/tokens'

export default function CheckIn() {
  const params = useLocalSearchParams<{ feeling?: string }>()
  const key: FeelingKey = isFeelingKey(params.feeling) ? params.feeling : 'okay'
  const feeling = FEELING_BY_KEY[key]
  const tone = tones[feeling.tone]
  const { add } = useSession()

  const [intensity, setIntensity] = useState(3)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      await add({ feeling: key, intensity, note: note.trim() || null })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setSaved(true)
    } catch {
      notify('Couldn’t save that', 'Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  // Heavy feeling, strongly felt: say so gently. No numbers here because they depend on the country.
  const showSupport = saved && feeling.valence < 0 && intensity >= 4

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tone }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen background={tone} contentStyle={{ paddingTop: space.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={() => router.back()}
            hitSlop={12}
            style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: onTone, alignItems: 'center', justifyContent: 'center' }}
          >
            <T variant="h3" color={onTone}>×</T>
          </Pressable>
        </View>

        {!saved ? (
          <>
            <T variant="label" color={onTone} style={{ marginTop: space.md, opacity: 0.75 }}>
              You’re feeling
            </T>
            <T variant="display" color={onTone} style={{ marginTop: space.xs }}>
              {feeling.label}
            </T>

            <T variant="h3" color={onTone} style={{ marginTop: space.xl, marginBottom: space.md }}>
              How strongly?
            </T>
            <IntensityPicker value={intensity} onChange={setIntensity} />

            <T variant="h3" color={onTone} style={{ marginTop: space.xl, marginBottom: space.sm }}>
              Anything you want to add?
            </T>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Optional. What’s going on?"
              placeholderTextColor="rgba(26,21,32,0.55)"
              multiline
              maxLength={2000}
              accessibilityLabel="Note"
              style={{
                minHeight: 120,
                borderRadius: radius.md,
                borderWidth: 1.5,
                borderColor: onTone,
                backgroundColor: 'rgba(255,255,255,0.35)',
                padding: space.md,
                paddingTop: space.md,
                fontFamily: fonts.sans,
                fontSize: 17,
                lineHeight: 24,
                color: onTone,
                textAlignVertical: 'top',
              }}
            />

            <Button label="Save check-in" kind="tone" tone={tone} loading={saving} onPress={() => void save()} style={{ marginTop: space.lg }} />
          </>
        ) : (
          <>
            <T variant="label" color={onTone} style={{ marginTop: space.md, opacity: 0.75 }}>
              Saved
            </T>
            <T variant="h1" color={onTone} style={{ marginTop: space.sm }}>
              {feeling.reply}
            </T>

            <View style={{ marginTop: space.xl, borderTopWidth: 1.5, borderTopColor: onTone, paddingTop: space.md }}>
              <T variant="label" color={onTone} style={{ opacity: 0.75 }}>
                One small thing
              </T>
              <T variant="lead" color={onTone} style={{ marginTop: space.sm }}>
                {feeling.tip}
              </T>
            </View>

            {showSupport && (
              <View style={{ marginTop: space.xl, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.45)', padding: space.md }}>
                <T variant="body" color={onTone}>
                  If this feels like too much, you don’t have to carry it alone. Reach out to someone you trust, a
                  professional, or a crisis line where you live. If you might be in danger, contact your local
                  emergency number.
                </T>
              </View>
            )}

            <Button label="Done" kind="tone" tone={tone} onPress={() => router.back()} style={{ marginTop: space.xl }} />
          </>
        )}
      </Screen>
    </KeyboardAvoidingView>
  )
}
