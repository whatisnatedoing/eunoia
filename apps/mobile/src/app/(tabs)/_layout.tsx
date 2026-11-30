import { Tabs } from 'expo-router'
import { Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { TabIcon } from '@/components/TabIcon'
import { fonts } from '@/theme/tokens'
import { useTheme } from '@/theme/useTheme'

export default function TabsLayout() {
  const { c } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.ink3,
        tabBarLabelStyle: { fontFamily: fonts.sansSemi, fontSize: 12 },
        tabBarStyle: {
          backgroundColor: c.paper,
          borderTopColor: c.lineSoft,
          height: 58 + Math.max(insets.bottom, Platform.OS === 'web' ? 8 : 0),
          paddingTop: 6,
        },
        sceneStyle: { backgroundColor: c.paper },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color }) => <TabIcon name="today" color={color} /> }} />
      <Tabs.Screen name="patterns" options={{ title: 'Patterns', tabBarIcon: ({ color }) => <TabIcon name="patterns" color={color} /> }} />
      <Tabs.Screen name="you" options={{ title: 'You', tabBarIcon: ({ color }) => <TabIcon name="you" color={color} /> }} />
    </Tabs>
  )
}
