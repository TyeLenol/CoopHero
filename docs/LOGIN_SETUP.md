# Supabase setup: login and farm data

Sign-in and farm data use [Supabase](https://supabase.com/docs) (Auth and Postgres), free tier. No public sign-up.

## 1. Create the project
1. Sign up at https://supabase.com and create a new project (any name, pick the closest region).
2. Go to **Project Settings → API** and copy:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **anon public** key
3. Paste both into `assets/js/config.js`. The anon key is meant to be public; never paste the `service_role` key.

## 2. Lock down sign-up and create the owner
1. **Authentication → Sign In / Providers → Email**: keep Email enabled, turn **off** "Allow new users to sign up".
2. **Authentication → Users → Add user → Create new user**: enter the owner's email and a password, tick **Auto Confirm User**.

## 3. Allow the reset-password link
**Authentication → URL Configuration**:
- **Site URL**: `http://localhost:8080`
- **Redirect URLs**: add `http://localhost:8080/reset-password.html`

(Add your real domain here too when the site goes online.)

## 4. Create the farm tables
So that logs, alert fixes and settings are kept in the farm's account (and every phone signed in to the farm sees the same data):

1. **SQL Editor → New query**, paste all of [`supabase/schema.sql`](../supabase/schema.sql) and press **Run**. Running it again later is safe.
2. Sign in to the dashboard. On first sign-in CoopHero creates your farm and uploads any logs, fixes and settings already saved in that browser.
3. **Settings → Your data** should now say "Saved to your farm account".

What is stored:

| Table | One row per | Who can change it |
|---|---|---|
| `farms` | farm: name and everything on the Settings page | owner |
| `farm_members` | person on the farm (owner or worker) | owner adds or removes workers |
| `daily_logs` | house per day: deaths, feed bags, water, eggs, problems, note, who logged it | everyone on the farm; only the owner deletes |
| `alert_fixes` | alert marked fixed, by whom and when | everyone on the farm; only the owner deletes |

Every table has row level security: a signed-in person only sees farms they belong to, and the public (anon) key reaches nothing. Until the tables exist the app keeps working with data saved in the browser only.

How it syncs: each page saves to the browser first, so it opens fast and works offline, then sends the change to Supabase. Opening a page pulls what others saved. Offline changes wait and are sent when the phone is back online. If two people log the same house on the same day, the last save wins.

Adding a worker (until the user admin screen exists): create their user under **Authentication → Users**, then in **SQL Editor** run
```sql
insert into farm_members (farm_id, user_id, role)
select f.id, u.id, 'worker' from farms f, auth.users u
where f.name = 'Your farm name' and u.email = 'worker@example.com';
```
Add them before they first sign in, or they get a farm of their own.

## 5. Try it
```bash
./run_coophero_docker.sh
```
Open http://localhost:8080/login.html and sign in.

## Pages
| Page | What it does |
|---|---|
| `login.html` | Sign in, and "Forgot password?" which emails a reset link |
| `reset-password.html` | Where the reset link lands; choose a new password |
| `dashboard.html` and the other app pages | Signed-in farm screens; send you to login if not signed in |

Free-tier note: Supabase's built-in email sender is rate-limited (a few emails per hour), which is fine for one owner.
