# TRADERAFROZ

Premium forex education website built with React, Vite, and Supabase. The public site keeps its calculators available without a backend; courses, testimonials, enquiries, and admin tools use Supabase when configured. Unconfirmed courses, testimonials, contact details, and trading results are not fabricated.

## Run the website

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local` using values from your Supabase project's API settings. Restart Vite after changing environment variables. The publishable key is intended for browser use; never put a Supabase secret or service-role key in a `VITE_` variable.

Without those values, the public site and calculators still work, but database content and enquiry submissions are unavailable and the admin dashboard displays a setup message.

## Local Supabase

Docker Desktop must be running before starting the local Supabase services:

```powershell
npx supabase start
npx supabase status
npx supabase db reset
npx supabase test db
```

Use the local API URL and publishable/anon key reported by Supabase in `.env.local`. The local configuration disables new sign-ups and uses `http://localhost:5173` for authentication redirects. `db reset` rebuilds the local database from the committed migrations.

## Hosted Supabase setup

1. Create a Supabase project and set the project URL and publishable key in `.env.local`.
2. In Supabase Authentication settings, disable new user sign-ups. The app has no registration page; this setting also prevents public registration at the backend.
3. Apply the migration to the linked project:

   ```powershell
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push --remote
   ```

4. Create the first administrator from the Supabase Dashboard's Authentication user management. In the SQL Editor, assign the administrator claim to that user's email, replacing the example address:

   ```sql
   update auth.users
   set raw_app_meta_data =
     coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'admin@example.com';
   ```

   Run this privileged SQL only in the Supabase Dashboard or another trusted administrative environment—never in the frontend. Sign out and back in so the account receives a refreshed token. Admin authorization uses `app_metadata.role`; user-editable metadata does not grant access.

5. Add verified profile, contact, course, and permission-confirmed testimonial information from `/admin/login` and the dashboard. The initial migration contains only the existing site copy; courses and testimonials start empty.

Supabase migrations create the `profiles`, `site_settings`, `courses`, `testimonials`, and `enquiries` tables, row-level security policies, and the `site-media` storage bucket. Do not expose a service-role key to the browser.

## Checks and deployment

```powershell
npm test
npm run build
npm run preview
```

Publish the generated `dist` directory on your static host. Configure SPA fallback/rewrite behavior so direct requests to `/admin/login` and `/admin/dashboard` serve `index.html`. Set the two `VITE_SUPABASE_*` variables in the host's build environment. The hosted Supabase project's allowed redirect URLs must include the deployed website origin.

## Content and risk

The public website displays only published courses and approved testimonials with confirmed permission. Contact details and biography/achievements must be supplied by the site owner. Forex trading carries significant risk; calculators are educational estimates and do not provide financial advice or guarantee results.
