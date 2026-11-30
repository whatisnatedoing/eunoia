import { type ReactNode } from 'react'
import {
  Pressable,
  ScrollView,
  Text as RNText,
  View,
  type RefreshControlProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { fonts, onTone, radius, space } from '@/theme/tokens'
import { useTheme } from '@/theme/useTheme'

/* ---------- Text ---------- */

const VARIANTS = {
  display: { fontFamily: fonts.serif, fontSize: 46, lineHeight: 47, letterSpacing: -1.8 },
  h1: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 37, letterSpacing: -1.1 },
  h2: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 30, letterSpacing: -0.7 },
  h3: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 26, letterSpacing: -0.4 },
  lead: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 30, letterSpacing: -0.3 },
  body: { fontFamily: fonts.sans, fontSize: 16.5, lineHeight: 24 },
  small: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.sansSemi, fontSize: 12, lineHeight: 16, letterSpacing: 1.6, textTransform: 'uppercase' },
} as const satisfies Record<string, TextStyle>

export type Variant = keyof typeof VARIANTS

export function T({
  variant = 'body',
  color,
  style,
  ...rest
}: TextProps & { variant?: Variant; color?: string }) {
  const { c } = useTheme()
  return <RNText {...rest} style={[VARIANTS[variant], { color: color ?? c.ink }, style]} />
}

/* ---------- Screen ---------- */

export function Screen({
  children,
  refreshControl,
  background,
  padTop = true,
  contentStyle,
}: {
  children: ReactNode
  refreshControl?: React.ReactElement<RefreshControlProps>
  background?: string
  padTop?: boolean
  contentStyle?: StyleProp<ViewStyle>
}) {
  const { c } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: background ?? c.paper }}
      contentContainerStyle={[
        {
          paddingTop: (padTop ? insets.top : 0) + space.lg,
          paddingBottom: insets.bottom + space.xxl,
          paddingHorizontal: space.lg,
          width: '100%',
          maxWidth: 620,
          alignSelf: 'center',
        },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  )
}

/* ---------- Button ---------- */

export function Button({
  label,
  onPress,
  kind = 'primary',
  tone,
  disabled,
  loading,
  style,
}: {
  label: string
  onPress: () => void
  kind?: 'primary' | 'secondary' | 'tone' | 'quiet'
  /** For kind="tone": the mood colour the button sits on. */
  tone?: string
  disabled?: boolean
  loading?: boolean
  style?: StyleProp<ViewStyle>
}) {
  const { c } = useTheme()
  const bg = kind === 'primary' ? c.ink : kind === 'tone' ? onTone : 'transparent'
  const fg = kind === 'primary' ? c.paper : kind === 'tone' ? (tone ?? '#fff') : c.ink
  const border = kind === 'secondary' ? c.line : 'transparent'
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled || !!loading, busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 56,
          paddingHorizontal: space.lg,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bg,
          borderWidth: 1.5,
          borderColor: border,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      <RNText style={{ fontFamily: fonts.sansSemi, fontSize: 17, color: fg }}>{loading ? 'One moment…' : label}</RNText>
    </Pressable>
  )
}

/* ---------- Bits ---------- */

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme()
  return (
    <View
      style={[
        { backgroundColor: c.card, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: c.lineSoft },
        style,
      ]}
    >
      {children}
    </View>
  )
}

export function Dot({ color, size = 12 }: { color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />
}
