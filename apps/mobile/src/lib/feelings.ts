import type { ToneName } from '@/theme/tokens'

export type FeelingKey = 'overwhelmed' | 'anxious' | 'sad' | 'drained' | 'okay' | 'calm' | 'hopeful'

export type Feeling = {
  key: FeelingKey
  label: string
  tone: ToneName
  /** -1 heavy, 0 neutral, +1 light. Used to turn a check-in into a score. */
  valence: -1 | 0 | 1
  /** What Eunoia says right after a check-in. Written by hand, not generated. */
  reply: string
  /** One small thing to try. Nothing here needs the app. */
  tip: string
}

export const FEELINGS: Feeling[] = [
  {
    key: 'overwhelmed',
    label: 'Overwhelmed',
    tone: 'coral',
    valence: -1,
    reply: 'That’s a lot to be holding at once. You don’t have to sort it all out right now.',
    tip: 'Write down everything in your head, then circle just one thing.',
  },
  {
    key: 'anxious',
    label: 'Anxious',
    tone: 'lilac',
    valence: -1,
    reply: 'Your thoughts are racing. Let’s slow down and look at what’s actually in front of you.',
    tip: 'Name five things you can see, then four you can touch.',
  },
  {
    key: 'sad',
    label: 'Sad',
    tone: 'mist',
    valence: -1,
    reply: 'I’m sorry it’s heavy today. You don’t have to explain it or fix it. It’s okay to let it be here for a while.',
    tip: 'Text someone you trust, even if it’s just to say hi.',
  },
  {
    key: 'drained',
    label: 'Drained',
    tone: 'stone',
    valence: -1,
    reply: 'Feeling empty doesn’t mean you’re failing. You might just need rest, and that’s allowed.',
    tip: 'Rest counts. Even five minutes with your eyes closed.',
  },
  {
    key: 'okay',
    label: 'Okay',
    tone: 'sage',
    valence: 0,
    reply: 'Okay is a perfectly good answer. Not every day needs a label.',
    tip: 'Notice one thing that’s going fine right now.',
  },
  {
    key: 'calm',
    label: 'Calm',
    tone: 'aqua',
    valence: 1,
    reply: 'Good. Take a second to notice what this feels like, so you can find your way back to it.',
    tip: 'Jot down what helped today.',
  },
  {
    key: 'hopeful',
    label: 'Hopeful',
    tone: 'butter',
    valence: 1,
    reply: 'Something feels lighter today. What changed? It’s worth writing down.',
    tip: 'Add it to your note, so you remember on a harder day.',
  },
]

export const FEELING_BY_KEY: Record<FeelingKey, Feeling> = Object.fromEntries(
  FEELINGS.map((f) => [f.key, f]),
) as Record<FeelingKey, Feeling>

export const INTENSITY_LABELS = ['A little', 'Some', 'Quite a bit', 'A lot', 'Completely'] as const

export function isFeelingKey(x: unknown): x is FeelingKey {
  return typeof x === 'string' && x in FEELING_BY_KEY
}
