# IRONCORE FIT v2.8 — Local development

## Run in VS Code
1. Extract the ZIP and open the extracted project folder, not an individual file.
2. With Python installed, open Terminal > New Terminal and run:
   ```powershell
   python -m http.server 8000 --bind 127.0.0.1
   ```
   Or run Terminal > Run Task > IRONCORE FIT: Start local server.
3. Visit http://127.0.0.1:8000/ in the browser. Alternatively use VS Code Live Server to serve the repository root.
4. Sign in with an existing authorized account. The local website connects to the same Supabase database as the deployed site; edits and records are real.

No npm install, React build, Node backend or .env file is required for this version. The frontend uses HTML, CSS and JavaScript, a pinned CDN library, and a Supabase public publishable key. Network access is required for authentication/database calls; external fonts and images have fallbacks.

## Database
Existing hosted database: do not rerun any SQL file against it. For an entirely new empty Supabase project only, review and run the scripts in this order:
1. supabase/schema.sql
2. supabase/shared_plans.sql
3. supabase/demo_checkout.sql
Then update the project URL and publishable key in js/core/database.js and configure exact auth callback URLs for the new site. For email verification or password recovery during local development, an owner should add the exact local URLs to Supabase Authentication URL Configuration (including /?recovery=1 when needed); retain the deployed production Site URL.

## Staff accounts
Registration creates a member account. The database owner provisions staff roles in public.profiles after verifying the intended account identity. Use distinct browser profiles or browsers to test separate roles. Never embed staff credentials or a service-role key.

## Version and scope
v2.8 modular edition includes the cinematic visual design, admin analytics, role-based dashboards, trainer assignments, membership management, announcements, shared and individual plans, simulated checkout and staff-recorded attendance. QR-style graphics are decorative demo illustrations, not scannable payment or identity codes. No real payments are processed. Notifications and cross-session updates require navigating or refreshing. Browser end-to-end testing remains pending.

Production site: https://ironcore-fit.vercel.app/
Repository: https://github.com/SujayVS/ironcore-fit

The .gitignore file is intentionally tracked. Local secrets, dependency caches, and machine-specific files are excluded. No prior hidden source files were needed in the original static deployment. See docs/CODE_WALKTHROUGH.md for the new folder structure and code flow.


## v2.8 — Attendance loyalty and member progress
The member overview displays a monthly staff-verified participation reward. Twelve distinct check-in dates in a calendar month qualify returning members for 10% off one simulated renewal; an unused reward remains available the following month. The server calculates the price, and the partial unique index prevents repeat redemption. A declined request releases the reward. The dashboard refreshes every 30 seconds while visible. Member progress displays attendance and completed scheduled activities, with private goals. Trainers see assigned members' activity completion, not private goals. No real payments, body measurements or progress photos are collected. For an empty Supabase project, apply `supabase/renewal_progress.sql` after `supabase/demo_checkout.sql`. Do not rerun migrations against the existing hosted database.
See [Renewal and progress guide](docs/RENEWAL_AND_PROGRESS.md).
