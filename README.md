# TRADERAFROZ

Premium forex education website built with React, Vite, and Supabase. The public site keeps its calculators available without a backend; courses, testimonials, enquiries, and admin tools use Supabase when configured. Unconfirmed courses, testimonials, contact details, and trading results are not fabricated.

## Run the website

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

For local work, start the local Supabase stack and copy its API URL and publishable/anon key from `npx supabase status` into `.env.local`. Set `VITE_TURNSTILE_SITE_KEY` there as well when testing enquiries. Restart Vite after changing environment variables. The publishable key and Turnstile site key are intended for browser use; never put a Supabase secret or service-role key in a `VITE_` variable. `.env.example` intentionally contains no hosted-project credentials.

Without those values, the public site and calculators still work, but database content and enquiry submissions are unavailable and the admin dashboard displays a setup message. Enquiries require both the site key and a deployed `submit-enquiry` function with server-side Turnstile verification.

## Local Supabase

Docker Desktop must be running before starting the local Supabase services:

```powershell
npx supabase start
npx supabase status
npx supabase db reset
npx supabase test db
```

Use the local API URL and publishable/anon key reported by Supabase in `.env.local`. The local configuration disables new sign-ups, enables TOTP MFA, and uses `http://localhost:5173` for authentication redirects. `db reset` rebuilds the local database from the committed migrations. No seed file is configured; courses and testimonials remain empty until deliberately created.

## Hosted Supabase setup

1. Create a dedicated staging project first. Set that project's URL and publishable key in local `.env.local` for staging checks; configure production values only in the production host's protected build environment. Set `VITE_TURNSTILE_SITE_KEY` to a Cloudflare Turnstile site key authorized for the exact deployed hostname.
2. In Supabase Authentication settings, disable new user sign-ups. The app has no registration page; this setting also prevents public registration at the backend.
3. Review all pending migrations and apply them to staging first. Do not push to production until the migration diff, backups, RLS behavior, and MFA enrollment/recovery have been checked and explicitly approved:

   ```powershell
   npx supabase login
   npx supabase link --project-ref <staging-project-ref>
   npx supabase db push
   ```

4. Configure the `submit-enquiry` Edge Function secrets for the linked staging project: `APP_ALLOWED_ORIGIN` must be the exact website origin (scheme and hostname, no path or trailing slash), and `TURNSTILE_SECRET_KEY` must be the private server-side Turnstile secret. Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. Do not copy the service-role key into `.env.local`, a browser variable, or source control. The function intentionally has gateway JWT verification disabled and enforces exact-origin CORS, server-side Turnstile validation, field limits, and published-course checks itself.

   ```powershell
   npx supabase functions deploy submit-enquiry
   ```

5. Create the first administrator from the Supabase Dashboard's Authentication user management. In the SQL Editor, assign the administrator claim to that user's email, replacing the example address:

   ```sql
   update auth.users
   set raw_app_meta_data =
     coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'admin@example.com';
   ```

   Run this privileged SQL only in the Supabase Dashboard or another trusted administrative environment—never in the frontend. Sign out and back in so the account receives a refreshed token. Admin authorization requires both `app_metadata.role=admin` and AAL2, which the app prompts the admin to enroll and verify with an authenticator app. Keep a documented account-recovery path because the database policies also deny admin access without MFA.

6. Add verified profile, contact, course, and permission-confirmed testimonial information from `/admin/login` and the dashboard. The initial migration contains only the existing site copy; courses and testimonials start empty.

Supabase migrations create the `profiles`, `site_settings`, `courses`, `testimonials`, and `enquiries` tables, row-level security policies, and the `site-media` storage bucket. Do not expose a service-role key to the browser.

## Checks and deployment

```powershell
npm test
npm run build
npm run preview
```

Publish the generated `dist` directory on your static host. Configure SPA fallback/rewrite behavior so direct requests to `/admin/login` and `/admin/dashboard` serve `index.html`. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_TURNSTILE_SITE_KEY` in the host's protected build environment. The hosted Supabase project's allowed redirect URLs must include the deployed website origin.

CI runs the Node test suite and a production Vite build on pushes and pull requests. Database pgTAP tests still require a working local Supabase CLI/Docker environment and should be run with `npx supabase test db` before release.

## Content and risk

The public website displays only published courses and approved testimonials with confirmed permission. Contact details and biography/achievements must be supplied by the site owner. Forex trading carries significant risk; calculators are educational estimates and do not provide financial advice or guarantee results.
