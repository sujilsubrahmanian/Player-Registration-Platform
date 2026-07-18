# Player Registration Platform

## Stack
- **Database / Auth / Storage / Realtime:** Supabase (Postgres)
- **Frontend:** React + Vite + JavaScript + Tailwind (mobile-first)
- **Hosting (free):** Frontend on Vercel, DB on Supabase
- **Mobile app (later):** Capacitor wrapping this same React app

## What's actually working now

### Organizer / Admin
- Sign up, log in (Supabase Auth)
- Create/edit a tournament: event name, sport, season, optional hosting club
  name, optional logo, registration fee, payment QR upload
- Toggle which fields are required from players (photo, role, payment,
  email, jersey number) and set the list of player roles
- Get a shareable public registration link per tournament
- **Manage Players page:** view every registered player, edit their auction
  number inline, change payment status (not required / pending / paid),
  manually add a player, remove a player, view uploaded payment-proof
  screenshots

### Players (no login required)
- Open the organizer's registration link
- Fill in a form that's built dynamically from the organizer's field
  settings — only asks for what that tournament actually needs
- Upload a photo (if required)
- See the organizer's payment QR and upload a payment screenshot (if the
  tournament has a registration fee)
- Get a confirmation screen on success

### Still on the roadmap
- **Phase 5:** Live auction view (real-time sold/unsold/price, via Supabase Realtime)
- **Phase 6:** PDF/PPTX export of player cards
- **Phase 7:** Admin panel (manage organizers)
- **Phase 8:** Capacitor mobile build (Android/iOS)

## Setup

### 1. Supabase project
1. https://supabase.com → New project (free tier)
2. **SQL Editor → New query** → paste all of `supabase/schema.sql` → Run
   (a brand-new project only needs this one file — all fixes below are
   already folded into it)
3. If you're updating an **existing** project instead of starting fresh, run
   these too, in order:
   - `supabase/hotfix_001_user_role_search_path.sql`
   - `supabase/hotfix_002_profiles_rls_recursion.sql`
   - `supabase/hotfix_003_team_name_optional.sql`
   - `supabase/hotfix_004_organizer_can_add_when_closed.sql`
4. **Project Settings → API** → copy your **Project URL** and **Publishable key**

### 2. Frontend
Write `.env` directly from the terminal (avoids paste corruption from editors):
```bash
cd frontend
cat > .env << 'EOF2'
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-KEY
EOF2
npm install
npm run dev
```

### 3. First account → Admin
1. Sign up once through the app (defaults to organizer role)
2. Confirm the email
3. In Supabase SQL Editor:
   ```sql
   update profiles set role = 'admin' where email = 'you@example.com';
   ```
4. Log out and back in

## Push to Git
```bash
git add -A
git commit -m "Phase 3 + 4: player registration form, player management"
git push
```

## Deploy to Vercel
1. https://vercel.com → sign in with GitHub
2. **Add New → Project** → import this repo
3. **Root Directory** → set to `frontend`
4. Framework preset should auto-detect as **Vite**
5. Add environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
6. Deploy

Any time you change an env var in Vercel later, trigger a manual
**Redeploy** — it won't auto-apply on its own.
