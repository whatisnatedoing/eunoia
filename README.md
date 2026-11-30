# Eunoia

One repo for everything: the website, the mobile app and the admin. They share one Supabase project, one brand folder and one set of colours.

```
eunoia/
├── apps/
│   ├── web/       Landing page + waitlist        React + Vite       -> Vercel
│   ├── admin/     Admin (waitlist, counts)       React + Vite       -> Vercel
│   └── mobile/    The app (iOS + Android)        Expo + TypeScript  -> EAS
├── brand/
│   ├── tokens.css   Colours, type, spacing. The one source for web and admin
│   ├── source/      SVG masters (logo, mark, app icons)
│   └── kit/         HD exports: PNGs, favicons, social images, brand sheet, palette
├── supabase/
│   ├── migrations/  The database, in order (waitlist, check-ins, admin counts)
│   └── setup.sql    All migrations in one file to paste into the SQL editor
└── scripts/         sync-brand.mjs, bundle-sql.mjs
```

## How the pieces are linked

| Link | How |
| --- | --- |
| **One database** | All three apps use the same Supabase project. The website writes to `waitlist`, the app writes to `checkins`, the admin reads both through the server. |
| **One set of people** | App users and the admin sign in with the same Supabase Auth (email + 6-digit code). The admin only lets in the emails listed in `ADMIN_EMAILS`. |
| **One look** | `brand/tokens.css` is the source. `npm run brand:sync` copies it into `apps/web` and `apps/admin`. `npm run brand:check` also checks the mobile app's colours still match. |
| **One set of logos** | Edit the masters in `brand/source`, export to `brand/kit`. The mobile app keeps its own copies in `apps/mobile/assets` because Expo needs them inside the project. |
| **Privacy line** | The admin never sees anyone's check-ins. It only gets counts from `admin_stats()`. What people feel and write stays between them and the app. |

## First-time setup

```bash
npm run install:all           # installs web, admin and mobile
```

**1. Supabase** (one project for everything)
1. Create a project at supabase.com.
2. SQL editor: paste and run `supabase/setup.sql`.
3. Authentication > Email Templates > **Magic Link**: make sure it contains `{{ .Token }}` (e.g. `Your Eunoia code is {{ .Token }}`). The app and admin both sign in with this code.
4. Authentication > Users > **Add user**: create your own admin account (tick "Auto confirm"). The admin login can't create accounts, on purpose.
5. Settings > API: you'll need the project URL, the `anon` key, and the `service_role` key.

**2. Environment variables**

| App | Where | Values |
| --- | --- | --- |
| `apps/web` | Vercel env vars | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |
| `apps/admin` | Vercel env vars | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS`, plus `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |
| `apps/mobile` | `apps/mobile/.env` | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` |

The `service_role` key goes in server settings only (Vercel). Never in the app and never in anything starting with `VITE_` or `EXPO_PUBLIC_`.

**3. Vercel** (two projects from this one repo)
- Import the repo twice. Set **Root Directory** to `apps/web` for the website and `apps/admin` for the admin. Framework: Vite. Each has its own `vercel.json`.
- Suggested domains: `eunoia.app` (web) and `admin.eunoia.app` (admin).

**4. Mobile**
- `apps/mobile` has its own README: run it with `npm run dev:mobile`, and change the placeholder bundle id (`com.eunoia.app`) before the first store build.

## Everyday commands

```bash
npm run dev:web        # website on :5173 (use `npx vercel dev` inside apps/web to test the waitlist API)
npm run dev:admin      # admin on :5174 (use `npx vercel dev` inside apps/admin for the API routes)
npm run dev:mobile     # Expo

npm run brand:sync     # after editing brand/tokens.css
npm run db:bundle      # after adding a migration, rebuilds supabase/setup.sql
npm run check          # brand + sql + mobile typecheck/tests + web and admin builds
```

Add a database change by creating a new file in `supabase/migrations` (name it with the next number, like `20261201000001_something.sql`), then run `npm run db:bundle`. If you start using the Supabase CLI, that folder is already in the layout it expects.

## What's built, what isn't

| | Status |
| --- | --- |
| Website | Done. Waitlist saves to Supabase. |
| Mobile app v1 | Mood check-ins + patterns, device-only or with an account. No chat yet. |
| Admin v1 | Sign in, overview counts and 14-day charts, waitlist list with search, CSV export and remove. |
| Not yet | Claude chat in the app, a privacy page, store links on the site, app-side crash reporting. |

Built by Danbury.
