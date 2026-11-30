# Eunoia (app)

Mood check-ins and patterns, for iOS and Android. Built with Expo (SDK 58), expo-router and Supabase.

Version 1 does one thing: you pick how you feel, say how strongly, optionally write a line, and over time the app shows you what your weeks look like. There is no AI in v1. The "patterns" are plain counting, and they stay quiet until there's enough data to say anything honest.

## Run it

```bash
npm install
cp .env.example .env      # fill in the two Supabase values (optional, see below)
npx expo start            # press i / a, or scan the QR code with Expo Go
```

`npm run typecheck` and `npm test` (the patterns logic) should both pass.

### Without Supabase

Leave `.env` empty. The app runs in **device-only mode**: check-ins are saved on the phone and nothing leaves it. The welcome screen shows a single "Get started" button.

### With Supabase

1. Create a project at supabase.com.
2. SQL editor: run `supabase/setup.sql` from the repo root (the check-ins part lives in `supabase/migrations/*_checkins.sql`). It creates the `checkins` table, row-level security (people can only read, add and delete their own rows) and the `delete_my_account()` function the app calls from **You → Delete my account**.
3. Authentication → Email Templates → **Magic Link**: the app signs in with a 6-digit code, so the template must contain `{{ .Token }}`. For example: `Your Eunoia code is {{ .Token }}`.
4. Project settings → API: copy the URL and the **anon** key into `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
   ```
   Never put the service-role key in the app.
5. Restart `npx expo start` (env vars are read at startup).

When someone who has been using the app device-only signs in, the app offers to bring their existing check-ins into the account.

## Before the first store build

- **Change the bundle id.** `app.json` uses `com.eunoia.app` for iOS and Android as a placeholder. Set your real one before you build, because it can't be changed after the first store submission.
- Builds go through EAS: `npm i -g eas-cli`, `eas login`, `eas build:configure`, then `eas build -p ios` / `-p android`.
- Apple requires in-app account deletion. It's there (You → Delete my account). Also needed for review: a privacy policy URL and the App Privacy answers (check-in text is health-adjacent personal data).
- Crisis support: the check-in screen shows a gentle "talk to a person" card on heavy entries, but no phone numbers, since they depend on country. Add region-specific lines before launch.

## Where things live

```
src/app/            screens (expo-router)
  welcome.tsx       first screen
  sign-in.tsx       email, then 6-digit code
  checkin.tsx       the check-in modal
  (tabs)/           Today, Patterns, You
src/lib/
  feelings.ts       the 7 feelings, their replies and tips (hand-written copy)
  patterns.ts       all the maths: week series, streak, trend, insights
  patterns.test.ts  run with `npm test`
  repo.ts           LocalRepo (AsyncStorage) and CloudRepo (Supabase) behind one interface
  session.tsx       auth + which repo is active
src/theme/          colour tokens (light + dark), type, spacing
src/components/     ui primitives, feeling tiles, week chart, brand marks
../../supabase    database setup (shared with the website and admin)
assets/             icons, splash, static Fraunces Soft fonts
```

## How the patterns work

Each check-in scores `valence × intensity`: heavy feelings are −1, Okay is 0, light feelings are +1, times intensity 1–5.

- **Week chart:** the last 7 local days, average score per day.
- **Streak:** consecutive days with a check-in. It survives until the end of today, so a missed morning doesn't reset it.
- **Trend sentence** ("lighter / heavier / about the same as last week"): only shown with at least 3 check-ins in each of the two weeks and a difference of at least 0.75.
- **"Noticed" insights** (e.g. a weekday that runs heavier): only shown after 14 check-ins, at least 3 on that weekday, and a gap of at least 1.25 from your own average.

## Not in v1

Chat with Claude, notifications and reminders, breathing exercises, voice, widgets. The Supabase + Claude API plan is in place for chat (a Supabase Edge Function that holds the Anthropic key, so it never ships in the app), but it isn't built yet.

Built by Danbury.
