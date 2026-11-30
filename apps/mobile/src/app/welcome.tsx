import { router } from 'expo-router'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Mark, Wordmark } from '@/components/Brand'
import { Button, Screen, T } from '@/components/ui'
import { useSession } from '@/lib/session'
import { fonts, onTone, radius, space, tones } from '@/theme/tokens'
import { useTheme } from '@/theme/useTheme'

export default function Welcome() {
  const { c } = useTheme()
  const { cloudAvailable, startLocal } = useSession()
  const insets = useSafeAreaInsets()

  return (
    <Screen padTop={false} contentStyle={{ paddingHorizontal: space.md, paddingTop: insets.top + space.md }}>
      {/* Colour block: the same lilac, butter and coral as the website */}
      <View style={{ height: 250, borderRadius: radius.xl, backgroundColor: tones.lilac, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', width: 230, height: 230, borderRadius: 115, left: -50, bottom: -80, backgroundColor: tones.butter }} />
        <View style={{ position: 'absolute', width: 66, height: 66, borderRadius: 33, right: 36, top: 30, backgroundColor: tones.coral }} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Mark size={110} color={onTone} />
        </View>
      </View>

      <View style={{ paddingHorizontal: space.sm, paddingTop: space.xl }}>
        <Wordmark height={26} ink={c.ink} dot={c.accent} />

        <T variant="display" style={{ marginTop: space.lg }}>
          For the days your head is too{' '}
          <T variant="display" color={c.accent} style={{ fontFamily: fonts.serifItalic }}>
            loud.
          </T>
        </T>

        <T variant="lead" color={c.ink2} style={{ marginTop: space.md }}>
          A quiet place to check in with how you feel, and to see how it changes over time.
        </T>

        <View style={{ marginTop: space.xl, gap: space.sm }}>
          {cloudAvailable ? (
            <>
              <Button label="Continue with email" onPress={() => router.push('/sign-in')} />
              <Button label="Use on this device only" kind="secondary" onPress={() => void startLocal()} />
              <T variant="small" color={c.ink3} style={{ textAlign: 'center', marginTop: space.sm }}>
                An account keeps your check-ins safe if you change phones. Without one, they stay on this phone.
              </T>
            </>
          ) : (
            <>
              <Button label="Get started" onPress={() => void startLocal()} />
              <T variant="small" color={c.ink3} style={{ textAlign: 'center', marginTop: space.sm }}>
                Your check-ins stay on this phone.
              </T>
            </>
          )}
        </View>
      </View>
    </Screen>
  )
}
