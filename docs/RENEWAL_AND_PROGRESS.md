# v2.8 — Renewal rewards and progress tracking

12 staff-recorded distinct check-in dates in a calendar month qualify a returning member for a 10% simulated renewal discount. The preceding month's unused reward remains eligible. No consecutive-day streak or additional exercise is required. The database RPC and insertion trigger determine eligibility and final price. The unique partial index prevents duplicate redemption; declining a request releases it. Existing payments remain unchanged.

Member progress uses existing workouts and attendance plus RLS-protected private goals. Trainers see assigned members' activity completion only. No body measurements, calorie targets or photos are collected. Member overview refreshes its data every 30 seconds while visible. Checkout remains simulation-only.

For a new empty database apply renewal_progress.sql after demo_checkout.sql. Do not rerun against the existing hosted project.

Files: js/features/progress.js, css/progress.css, dashboard.js, memberships.js, payments.js, layout.js, router.js, events.js and supabase/renewal_progress.sql.
