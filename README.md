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
