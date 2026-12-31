# Little Wish

A personalized New Year wish experience built with Next.js.

## Run locally

```powershell
cd littlewish-new-year-website/newyear-wish
npm install
npm run dev
```

Open the URL printed by Next.js (usually `http://localhost:3000`, or `3001` if that port is busy).

## Demo mode

The app runs without credentials. Generated wishes are stored in server memory and are clearly labelled as demo links. They disappear when the dev server restarts.

## Permanent Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Add the project URL and server-only service-role key.
4. Run `supabase/migrations/001_wishes.sql` in the Supabase SQL editor.
5. Restart `npm run dev`.

The migration creates private `wishes` and `wish_photos` tables and a private `wish-photos` storage bucket. The current local demo route is ready; connect the server API to Supabase before production deployment so generated links persist across restarts.
