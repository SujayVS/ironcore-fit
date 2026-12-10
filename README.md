# IRONCORE FIT — Gym Membership Management System

Version 2.8, modular source edition. Static HTML, CSS and vanilla JavaScript + Supabase Auth/PostgreSQL. No Node server or build step required.

## Run locally
```
python -m http.server 8000 --bind 127.0.0.1
```
Open http://127.0.0.1:8000/. Use VS Code Live Server if preferred. Open the whole extracted project directory.

- [Local setup](LOCAL_SETUP.md)
- [Step-by-step code walkthrough](docs/CODE_WALKTHROUGH.md)
- [Database SQL](supabase/)
- [Production website](https://ironcore-fit.vercel.app/)

This local edition connects to the existing hosted database. Use authorized demo accounts. No private credentials are included. The demo payment and attendance QR-style images are decorative and no real payments are processed. The scripts preserve the original role logic and Supabase integration; production remains on main.


## v2.8 — Attendance loyalty and member progress
The member overview displays a monthly staff-verified participation reward. Twelve distinct check-in dates in a calendar month qualify returning members for 10% off one simulated renewal; an unused reward remains available the following month. The server calculates the price, and the partial unique index prevents repeat redemption. A declined request releases the reward. The dashboard refreshes every 30 seconds while visible. Member progress displays attendance and completed scheduled activities, with private goals. Trainers see assigned members' activity completion, not private goals. No real payments, body measurements or progress photos are collected. For an empty Supabase project, apply `supabase/renewal_progress.sql` after `supabase/demo_checkout.sql`. Do not rerun migrations against the existing hosted database.
See [Renewal and progress guide](docs/RENEWAL_AND_PROGRESS.md).
