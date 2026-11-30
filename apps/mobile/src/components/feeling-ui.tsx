import { useState } from 'react'
import { Pressable, useWindowDimensions, View } from 'react-native'
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg'
import { FEELING_BY_KEY, INTENSITY_LABELS, type Feeling } from '@/lib/feelings'
import { score, type DayPoint } from '@/lib/patterns'
import { fonts, onTone, radius, space, tones } from '@/theme/tokens'
import { useTheme } from '@/theme/useTheme'
import { T } from './ui'

/** A big colour tile. Tapping it starts a check-in. */
export function FeelingTile({ feeling, onPress, wide }: { feeling: Feeling; onPress: () => void; wide?: boolean }) {
  // Size the label from the screen so "Overwhelmed" (the longest) always fits one line.
  const { width } = useWindowDimensions()
  const textWidth = (Math.min(width, 560) - space.lg * 2 - space.sm) / 2 - space.md * 2
  const fontSize = Math.max(17, Math.min(26, Math.floor(textWidth / 6.9)))
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`I feel ${feeling.label.toLowerCase()}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexBasis: wide ? '100%' : '48%',
        flexGrow: 1,
        minHeight: 96,
        borderRadius: radius.lg,
        backgroundColor: tones[feeling.tone],
        padding: space.md,
        justifyContent: 'flex-end',
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      <T variant="h2" color={onTone} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ fontSize, lineHeight: Math.round(fontSize * 1.18) }}>
        {feeling.label}
      </T>
    </Pressable>
  )
}

/** Five steps, from "a little" to "completely". */
export function IntensityPicker({
  value,
  onChange,
  ink = onTone,
}: {
  value: number
  onChange: (n: number) => void
  ink?: string
}) {
  return (
    <View>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {[1, 2, 3, 4, 5].map((n) => {
          const on = n === value
          const size = 34 + n * 5
          return (
            <Pressable
              key={n}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${n} of 5, ${INTENSITY_LABELS[n - 1]}`}
              onPress={() => onChange(n)}
              hitSlop={6}
              style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 2,
                borderColor: ink,
                backgroundColor: on ? ink : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <T variant="small" color={on ? '#fff' : ink} style={{ fontFamily: fonts.sansSemi }}>
                {n}
              </T>
            </Pressable>
          )
        })}
      </View>
      <T variant="body" color={ink} style={{ marginTop: space.md, textAlign: 'center', fontFamily: fonts.sansMedium }}>
        {INTENSITY_LABELS[value - 1]}
      </T>
    </View>
  )
}

/** Small row of dots showing how strong a check-in was. */
export function IntensityDots({ n, color }: { n: number; color: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={`${n} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color, opacity: i <= n ? 1 : 0.2 }} />
      ))}
    </View>
  )
}

/* ---------- Week chart ---------- */

const H = 210
const PAD = { l: 18, r: 18, t: 26, b: 36 }
const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

/** Seven days. Higher dots are lighter days, lower dots are heavier ones. Dot colour is the day's main feeling. */
export function WeekChart({ days, width }: { days: DayPoint[]; width: number }) {
  const { c } = useTheme()
  if (width <= 0) return null
  const plotW = width - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b
  const x = (i: number) => PAD.l + (plotW * (i + 0.5)) / days.length
  const y = (s: number) => PAD.t + ((5 - s) / 10) * plotH
  const zero = y(0)

  const pts = days.map((d, i) => (d.avg === null ? null : { x: x(i), y: y(d.avg), d }))
  const segments: string[] = []
  let run: string[] = []
  pts.forEach((p) => {
    if (p) run.push(`${run.length ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    else { if (run.length > 1) segments.push(run.join(' ')); run = [] }
  })
  if (run.length > 1) segments.push(run.join(' '))

  return (
    <Svg width={width} height={H}>
      <Line x1={PAD.l} x2={width - PAD.r} y1={zero} y2={zero} stroke={c.line} strokeWidth={1.5} strokeDasharray="3 7" />
      <SvgText x={PAD.l} y={PAD.t - 10} fontSize={11} fontFamily={fonts.sansMedium} fill={c.ink3}>
        lighter
      </SvgText>
      <SvgText x={PAD.l} y={H - PAD.b + 2} fontSize={11} fontFamily={fonts.sansMedium} fill={c.ink3}>
        heavier
      </SvgText>
      {segments.map((d, i) => (
        <Path key={i} d={d} stroke={c.ink3} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
      {pts.map((p, i) =>
        p ? (
          <Circle
            key={days[i].key}
            cx={p.x}
            cy={p.y}
            r={8}
            fill={p.d.dominant ? tones[FEELING_BY_KEY[p.d.dominant].tone] : c.card}
            stroke={c.ink}
            strokeWidth={2}
          />
        ) : null,
      )}
      {days.map((d, i) => {
        const today = i === days.length - 1
        return (
          <SvgText
            key={d.key}
            x={x(i)}
            y={H - 10}
            fontSize={13}
            textAnchor="middle"
            fontFamily={today ? fonts.sansBold : fonts.sansMedium}
            fill={today ? c.accent : c.ink3}
          >
            {LETTERS[d.date.getDay()]}
          </SvgText>
        )
      })}
    </Svg>
  )
}

/** A bar, filled to `ratio` of the available width. */
export function Bar({ ratio, color }: { ratio: number; color: string }) {
  const { c } = useTheme()
  const [w, setW] = useState(0)
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: 14, borderRadius: 7, backgroundColor: c.lineSoft, overflow: 'hidden' }}>
      <View style={{ height: 14, borderRadius: 7, width: Math.max(14, w * ratio), backgroundColor: color }} />
    </View>
  )
}

export { score }
