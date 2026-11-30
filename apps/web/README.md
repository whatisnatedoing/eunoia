# Eunoia website

Landing page and waitlist. React + Vite, deployed on Vercel (set the Vercel project's Root Directory to `apps/web`). Part of the Eunoia monorepo: see the README at the repo root.

## Where things live

| To change…                     | Edit                                       |
| ------------------------------ | ------------------------------------------ |
| Colours, fonts, spacing        | `brand/tokens.css` at the repo root, then `npm run brand:sync` (this app's `src/styles/tokens.css` is a generated copy) |
| Any of the words on the page   | `src/content.js` (and the hero in `Hero.jsx`) |
| A section's layout             | `src/components/<Section>.jsx` and `.css`  |
| Section order                  | `src/App.jsx`                              |
| Mood colours and wave shapes   | `FEELINGS` in `src/content.js` (colours are tokens in `tokens.css`) |
| Feature card illustrations     | `src/components/Art.jsx`                   |
| The chat in the hero phone     | `src/components/Phone.jsx` (made-up conversation, not a real screenshot) |
| Breathing exercise timing      | top of `src/components/Breathe.jsx`        |
| Logo files (SVG, PNG, icons)   | `brand/`                                   |

`src/styles/tokens.css` is the single source of truth for the visual identity. The app and admin should import this same file so everything stays consistent.

## Logo

`brand/` holds the vector masters (SVG) of the wordmark, the mark and the app icons. The full kit, with HD PNGs, iOS and Android icon sizes, favicons and the social image, is the separate `eunoia-brand-kit` folder.

`public/favicon.svg` and `public/apple-touch-icon.png` are what the browser and iOS use.

On the site, `src/components/Logo.jsx` draws the wordmark inline so the i-dot follows the accent colour in dark mode.

## Waitlist (Vercel + Supabase)

The email form posts to `/api/waitlist` (`api/waitlist.js`, a Vercel serverless function), which saves the address to a Supabase table. It ignores duplicates, checks the email, and has a hidden honeypot field for bots.

One-time setup:

1. In Supabase, open the SQL editor and run `supabase/setup.sql` from the repo root (it sets up the website, app and admin tables in one go; the waitlist is the first part). It creates a locked-down `waitlist` table.
2. In Vercel, go to Project Settings > Environment Variables and add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (from Supabase > Project Settings > API). Use the `service_role` key, which stays on the server. Never put it in code the browser can see.
3. Redeploy. Signups appear in the Supabase table editor, and the admin page (`apps/admin`) reads the same table.

Until those two variables exist, the form shows "That didn't go through" instead of saving.

## Develop

```bash
npm install
npm run dev      # front end only; the form needs the API, so for that use `npx vercel dev`
npm run build    # production build into dist/
```

Fonts (Fraunces, Figtree) are self-hosted through `@fontsource` packages, so there are no external font requests.
