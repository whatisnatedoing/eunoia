import { useColorScheme } from 'react-native'
import { colors, type Scheme, type ThemeColors } from './tokens'

export function useTheme(): { c: ThemeColors; scheme: Scheme } {
  const scheme: Scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  return { c: colors[scheme], scheme }
}
