# Player Registration Platform — Player Registration & Auction Platform

## Stack
- **Database / Auth / Storage / Realtime:** Supabase (Postgres)
- **Frontend:** React + Vite + TypeScript + Tailwind (mobile-first)
- **Hosting (free):** Frontend on Vercel, DB on Supabase
- **Mobile app (later):** Capacitor wrapping this same React app

## Phase 1 — What's included
- Full database schema (`supabase/schema.sql`) with:
  - `profiles` (Organizer/Admin, extending Supabase Auth)
  - `tournaments` (team name, sport, season, logo, configurable field rules, QR code)
  - `players` (registration data, payment status, auction sold/unsold fields)
  - Row Level Security policies enforcing the 3-role model at the database level
  - Storage buckets for player photos, payment proofs, team assets
- React app with:
  - Public landing page
  - Organizer/Admin signup & login (Supabase Auth)
  - Protected dashboard route (placeholder — Phase 2 fills this in)
  - Public player-registration route stub (Phase 3 fills this in)

## Step-by-step setup

### 1. Create your Supabase project
1. Go to https://supabase.com → New project (free tier).
2. Wait for it to finish provisioning.
3. Go to **SQL Editor** → paste the entire contents of `supabase/schema.sql` → **Run**.
4. Go to **Project Settings → API** → copy your **Project URL** and **anon public key**.

### 2. Configure the frontend
```bash
cd frontend
cp .env.example .env
# paste your Project URL and anon key into .env
npm install
npm run dev
```
Open the printed local URL (e.g. `http://localhost:5173`) — you should see the landing page.

### 3. Create your own account and make yourself Admin
1. Click **Organizer/Admin Login → Create an account**, sign up with your email.
2. Confirm the email (check inbox — Supabase sends this automatically).
3. Log in — you'll land on the placeholder dashboard as an **organizer** (default role).
4. In Supabase **SQL Editor**, run:
   ```sql
   update profiles set role = 'admin' where email = 'you@example.com';
   ```
5. Log out and back in — your dashboard will now show the Admin role.

## Push this to Git
```bash
cd player-registration-platform
git init
git add .
git commit -m "Phase 1: Supabase schema, auth, project scaffold"
```
Then create an empty repo on GitHub (no README/gitignore, since we already have one), and:
```bash
git remote add origin https://github.com/YOUR-USERNAME/player-registration-platform.git
git branch -M main
git push -u origin main
```

## Deploy for free (once you're ready)
- **Frontend → Vercel:** Import the GitHub repo at https://vercel.com/new, set root directory to `frontend`, add the two `VITE_SUPABASE_*` env vars in Vercel's project settings, deploy.
- **Database → already live** on Supabase, no separate deploy needed.
- (Phase 6 will add a small backend service for PDF/PPTX export — that gets deployed free on Render.)

## Roadmap (next phases — just say "next phase" when ready)
- ~~**Phase 2:** Real Organizer dashboard — create/edit tournament, set field-config toggles (which fields required), upload team logo & QR code, generate the public registration link.~~ ✅ Done
- **Phase 3:** Public player registration form, built dynamically from the organizer's field-config, with photo upload and payment-proof upload.
- **Phase 4:** Organizer's player management screen — table/list view, manually add/delete players, mark paid/unpaid, edit player numbers.
- **Phase 5:** Live auction view — real-time player card display (using Supabase Realtime) with sold/unsold/price controls.
- **Phase 6:** PDF & PPTX export of the squad/player cards.
- **Phase 7:** Admin panel — manage all organizers, activate/deactivate accounts.
- **Phase 8:** Wrap the finished app with Capacitor and produce Android/iOS builds.
