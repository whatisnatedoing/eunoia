import {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
} from '@expo-google-fonts/figtree'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { SessionProvider, useSession } from '@/lib/session'
import { useTheme } from '@/theme/useTheme'

// When signed out, always start on the welcome screen.
export const unstable_settings = { initialRouteName: 'welcome' }

void SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  return (
    <SessionProvider>
      <Gate />
    </SessionProvider>
  )
}

function Gate() {
  const { status } = useSession()
  const { c } = useTheme()
  const [fontsLoaded, fontError] = useFonts({
    FrauncesSoft: require('../../assets/fonts/FrauncesSoft-Regular.ttf'),
    FrauncesSoftMedium: require('../../assets/fonts/FrauncesSoft-Medium.ttf'),
    FrauncesSoftItalic: require('../../assets/fonts/FrauncesSoft-Italic.ttf'),
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
  })

  const ready = (fontsLoaded || !!fontError) && status !== 'loading'
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync()
  }, [ready])
  if (!ready) return null

  const signedIn = status === 'cloud' || status === 'local'

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.paper } }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="checkin" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </>
  )
}
