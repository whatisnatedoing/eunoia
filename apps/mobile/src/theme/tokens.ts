/*
  Eunoia design tokens for the app.
  These mirror src/styles/tokens.css on the website so both look like one brand.
*/

export type Scheme = 'light' | 'dark'

export const colors = {
  light: {
    paper: '#F4EFE6',
    paper2: '#EAE3D6',
    card: '#FBF8F2',
    ink: '#1A1520',
    ink2: '#4A4352',
    ink3: '#6A6272',
    line: 'rgba(26, 21, 32, 0.16)',
    lineSoft: 'rgba(26, 21, 32, 0.09)',
    accent: '#5E4B8B',
    accentSoft: '#E4DBF3',
    onAccent: '#FFFFFF',
    deep: '#241A3C',
    danger: '#A8352B',
  },
  dark: {
    paper: '#15111A',
    paper2: '#1D1824',
    card: '#231D2B',
    ink: '#F3ECE2',
    ink2: '#CFC6D6',
    ink3: '#A399AD',
    line: 'rgba(243, 236, 226, 0.18)',
    lineSoft: 'rgba(243, 236, 226, 0.1)',
    accent: '#BBA9F2',
    accentSoft: '#2E2547',
    onAccent: '#15111A',
    deep: '#2B2147',
    danger: '#F08C80',
  },
} as const

export type ThemeColors = { [K in keyof (typeof colors)['light']]: string }

/** Mood colours. The same in light and dark. Text on them is always `onTone`. */
export const tones = {
  lilac: '#CBBDF3',
  coral: '#F26B4F',
  butter: '#F5D56E',
  sage: '#B7D8C4',
  aqua: '#A8D4D6',
  peach: '#F6C3A0',
  stone: '#D3CCC2',
  mist: '#BCC9EA',
} as const
export type ToneName = keyof typeof tones
export const onTone = '#1A1520'

export const fonts = {
  serif: 'FrauncesSoft',
  serifMedium: 'FrauncesSoftMedium',
  serifItalic: 'FrauncesSoftItalic',
  sans: 'Figtree_400Regular',
  sansMedium: 'Figtree_500Medium',
  sansSemi: 'Figtree_600SemiBold',
  sansBold: 'Figtree_700Bold',
} as const

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const
export const radius = { sm: 12, md: 20, lg: 28, xl: 36, pill: 999 } as const
