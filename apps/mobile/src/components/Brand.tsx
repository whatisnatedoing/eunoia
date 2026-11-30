import Svg, { G, Path } from 'react-native-svg'
import { WORDMARK_DOT, WORDMARK_LETTERS, WORDMARK_RATIO } from './wordmarkPaths'

/** The open, tilted "e". */
export function Mark({ size = 32, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel="Eunoia">
      <G rotation={-18} origin="32, 32">
        <Path
          d="M54.00 32.00A22 22 0 1 0 47.56 47.56M10.00 32.00H54.00"
          fill="none"
          stroke={color}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  )
}

/** The "eunoia" wordmark. `ink` for the letters, `dot` for the dot on the i. */
export function Wordmark({ height = 28, ink, dot }: { height?: number; ink: string; dot: string }) {
  return (
    <Svg width={height * WORDMARK_RATIO} height={height} viewBox="0 0 308.44 74.60" accessibilityLabel="Eunoia">
      <Path d={WORDMARK_LETTERS} fill={ink} />
      <Path d={WORDMARK_DOT} fill={dot} />
    </Svg>
  )
}
