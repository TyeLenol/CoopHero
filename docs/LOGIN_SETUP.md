# Owner login setup (Supabase)

Sign-in uses [Supabase Auth](https://supabase.com/docs/guides/auth), free tier. One owner account, no public sign-up.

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

## 4. Try it
```bash
./run_coophero_docker.sh
```
Open http://localhost:8080/login.html and sign in.

## Pages
| Page | What it does |
|---|---|
| `login.html` | Sign in, and "Forgot password?" which emails a reset link |
| `reset-password.html` | Where the reset link lands; choose a new password |
| `dashboard.html` | Signed-in placeholder; sends you to login if not signed in |

Free-tier note: Supabase's built-in email sender is rate-limited (a few emails per hour), which is fine for one owner.
