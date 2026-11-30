/*
  All the words on the page live here, so the voice can be edited in one place.
  Written to sound like a person talking: short sentences, plain words, nothing
  promised that the product doesn't do.
*/

export const FEATURES = [
  {
    title: 'Talk, if typing is too much',
    art: 'talk',
    tone: 'lilac',
    body: 'Press record and say what’s going on. Eunoia listens for your tone and your pauses as well as your words, and tells you what it noticed.',
  },
  {
    title: 'Take another look at a thought',
    art: 'reframe',
    tone: 'butter',
    body: 'Write down the thing you keep telling yourself. Eunoia points out where the thinking might be getting stuck and offers other ways to see it. Think of a level-headed friend, not a therapist.',
  },
  {
    title: 'A button for the worst moments',
    art: 'panic',
    tone: 'coral',
    body: 'One tap opens guided breathing and a grounding exercise (the 5-4-3-2-1 one), with calm words until it passes.',
  },
  {
    title: 'Patterns over time',
    art: 'patterns',
    tone: 'sage',
    body: 'Eunoia keeps track of how you feel, what you were doing and when. After a while it can tell you things like “your mood tends to drop on Sunday evenings.”',
  },
  {
    title: 'Small exercises for when you only have a minute',
    art: 'minute',
    tone: 'aqua',
    body: 'Thirty to sixty seconds each. There are ones for anxiety, for confidence, and for getting your focus back.',
  },
  {
    title: 'Something to work on',
    art: 'goal',
    tone: 'peach',
    body: 'Pick a goal, like feeling less anxious, being more confident or overthinking less. You get a small prompt or challenge each day, and you can see how far you’ve come.',
  },
]

/** `tone` is the colour the panel turns; `wave` shapes the line (taller and jumpier means louder). */
export const FEELINGS = [
  {
    name: 'Overwhelmed',
    tone: 'coral',
    wave: { amp: 30, freq: 2.3, speed: 3.2, jitter: 1, sag: 0 },
    reply: 'That’s a lot to be holding at once. You don’t have to sort it all out right now. Want to slow your breathing first?',
    suggestion: 'a few rounds of 4-7-8 breathing',
  },
  {
    name: 'Anxious',
    tone: 'lilac',
    wave: { amp: 26, freq: 1.8, speed: 2.4, jitter: 0.7, sag: 0 },
    reply: 'Your thoughts are racing. Let’s slow down and look at what’s actually in front of you.',
    suggestion: 'the 5-4-3-2-1 grounding exercise',
  },
  {
    name: 'Calm',
    tone: 'aqua',
    wave: { amp: 15, freq: 0.5, speed: 0.6, jitter: 0, sag: 0 },
    reply: 'Good. This is a nice time to say it out loud or write it down, so you remember what this feels like.',
    suggestion: 'a short voice note',
  },
  {
    name: 'Hopeful',
    tone: 'butter',
    wave: { amp: 17, freq: 0.8, speed: 1, jitter: 0.1, sag: -1 },
    reply: 'Something feels lighter today. What changed? It’s worth writing down.',
    suggestion: 'a quick note to your future self',
  },
  {
    name: 'Drained',
    tone: 'stone',
    wave: { amp: 4, freq: 0.4, speed: 0.3, jitter: 0, sag: 1 },
    reply: 'Feeling empty doesn’t mean you’re failing. You might just need rest, and that’s allowed.',
    suggestion: 'a one-minute rest',
  },
]

export const DAY = [
  {
    when: 'In the morning,',
    text: 'Eunoia asks how you’re feeling. You pick a mood. It takes about ten seconds.',
  },
  {
    when: 'When something’s on your mind,',
    text: 'you talk or write about it. Eunoia reads it and sends back a short summary, what seems to be bothering you, and a few other ways to look at it.',
  },
  {
    when: 'Each week,',
    text: 'it shows you what it noticed, like which days are harder for you and what was going on around them.',
  },
]

export const FOOTER_LINKS = [
  ['What it does', '#features'],
  ['How it works', '#how'],
  ['Join the waitlist', '#waitlist'],
]
