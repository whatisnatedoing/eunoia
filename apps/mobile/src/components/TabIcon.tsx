import type { ColorValue } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

export type TabIconName = 'today' | 'patterns' | 'you'

/** Three simple line icons, drawn in the same stroke as the logo mark. */
export function TabIcon({ name, color, size = 26 }: { name: TabIconName; color: ColorValue; size?: number }) {
  const p = { stroke: color, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      {name === 'today' && (
        <>
          <Circle cx="14" cy="14" r="8" {...p} />
          <Path d="M9.5 14.5h9" {...p} />
        </>
      )}
      {name === 'patterns' && <Path d="M3 17c3-8 5-8 7 0s4 8 7 0 4-8 8-2" {...p} />}
      {name === 'you' && (
        <>
          <Circle cx="14" cy="10" r="4.2" {...p} />
          <Path d="M5.5 24c1-5 4-7 8.5-7s7.500 2 8.500 7" {...p} />
        </>
      )}
    </Svg>
  )
}
