# ironcore-fit
IRONCORE FIT – Full-stack Gym Membership Management System

## Run locally
Serve the repository root with VS Code Live Server or `python -m http.server 8000`. The app uses a pinned Supabase browser library from jsDelivr and a public publishable key. Never expose service-role keys.

## Portals
Member: membership requests, workouts, meal ideas, trainer sessions, messages, attendance and support. Trainer: assigned members, plans, sessions and messages. Admin: roster, trainer assignments, membership approvals, plans, attendance, complaints, feedback and notices. All data is stored in Supabase and protected by RLS.

## Account setup
The schema in supabase/schema.sql has already been applied to the dedicated project. Do not rerun it against that database. Public registration creates member accounts only. The project owner must provision staff roles through the trusted Supabase dashboard, after verifying the intended account UUID. Set Authentication > URL Configuration to the production URL and allow the exact production root and recovery callback (?recovery=1). Verify email delivery before the demo.

## Limitations and checks
No payment processing; approved memberships last 30 days. Messaging uses manual refresh, not live subscriptions. No QR check-in or video calls. Photos and fonts load from external sources with visual fallbacks. JavaScript syntax and anonymous plan retrieval passed; live browser, email callback and authenticated multi-role flows remain unverified. Use fictional demo accounts and no real member data.


## v2.8 — Attendance loyalty and member progress
The member overview displays a monthly staff-verified participation reward. Twelve distinct check-in dates in a calendar month qualify returning members for 10% off one simulated renewal; an unused reward remains available the following month. The server calculates the price, and the partial unique index prevents repeat redemption. A declined request releases the reward. The dashboard refreshes every 30 seconds while visible. Member progress displays attendance and completed scheduled activities, with private goals. Trainers see assigned members' activity completion, not private goals. No real payments, body measurements or progress photos are collected. For an empty Supabase project, apply `supabase/renewal_progress.sql` after `supabase/demo_checkout.sql`. Do not rerun migrations against the existing hosted database.
