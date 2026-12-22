# Vidyastu website

Static site, no build step.

Deploy: run `npx vercel` in this folder, or push it to GitHub and import the repo at vercel.com/new (Framework Preset: Other).


## Backend setup (sign-up form)

1. Create a free project at supabase.com. In the SQL Editor, run `supabase.sql`.
2. Copy the Project URL (`https://xxxx.supabase.co`) and a **secret key** (`sb_secret_...`) from Project Settings > API Keys.
3. In Vercel, import the project (Framework Preset: Other) and add these Environment Variables:
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
4. Deploy. If you add or change variables later, redeploy.

Never put the secret key in `index.html`, `js/` or GitHub.

Sign-ups appear in Supabase under Table Editor > subscribers.

To test locally, run `npx vercel dev` (opening `index.html` directly will not run the API).
