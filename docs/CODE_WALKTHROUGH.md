# IRONCORE FIT — Modular code walkthrough (v2.7)

This branch reorganizes the existing working project for readability and explanation. It does not introduce a new framework or database. The production branch remains unchanged. AI-assisted development was used; explain the code and your own contributions accurately.

## 1. Start the application
Open the extracted folder in VS Code and run `python -m http.server 8000 --bind 127.0.0.1`. Visit http://127.0.0.1:8000/. Or use Live Server. No npm installation is required.

## 2. Explain frontend structure
- **index.html**: initial HTML and script/style loading order.
- **css/public.css**: base styles, home, navigation and pricing cards.
- **css/auth.css**: account forms.
- **css/workspace.css**: dashboards, sidebar, rows and shared components.
- **css/responsive.css**: mobile breakpoints; **connection.css**: connection status.
- **css/checkout.css** and **analytics.css**: payment dialog, attendance pass and charts.
- **css/theme.css**: final cinematic design overrides. CSS cascade order is intentional.
- **js/core/state.js**: shared state and timeout.
- **js/core/ui.js**: reusable markup and HTML escaping.
- **js/core/database.js**: SDK loading, session lookup, data retrieval and updates.
- **js/pages/public.js**, **auth.js**, **layout.js**: public screens, login/registration, role-specific menu.
- **js/core/router.js**: hash routes, role checks and screen rendering.
- **js/core/events.js**: form submissions and button actions.
- **js/main.js**: starts the application.

## 3. Explain feature modules
| File | Purpose | Supabase tables |
|---|---|---|
| dashboard.js | Member/trainer overview, admin charts and expiry | profiles, memberships, workouts, appointments, attendance, complaints, announcements |
| memberships.js | Plan request and approval view | memberships, plans |
| payments.js | Simulated payment success/failure and demo reference | memberships, plans |
| members.js | Roster and trainer assignment | profiles, assignments |
| training.js | Workouts and flexible meal ideas | workouts, meals, shared_plans |
| appointments.js | Member-trainer appointment requests | appointments, assignments |
| messages.js | Assigned pair private conversation | messages, assignments |
| attendance.js | Admin check-in and member history | attendance |
| support.js | Complaints and feedback | complaints, feedback |
| admin.js | Membership catalogue and announcements | plans, announcements |

The screen modules render views; shared write actions are in core/events.js (and the simulated checkout in payments.js). All scripts are classic deferred scripts, loaded in the order shown in index.html. They intentionally share state through the browser's global lexical environment. Do not reorder script tags without reviewing dependencies.

## 4. Explain database and security
Supabase Auth creates sessions; the profiles table stores the role. The SQL files under supabase define tables, constraints, auth triggers and Row Level Security. The browser uses a publishable key, not a service-role key. Client menu restrictions are for navigation; RLS provides server-side authorization. Registration creates a member; trusted staff set trainer/admin roles.

## 5. Demonstrate the data flow
1. The visitor opens index.html and main.js starts the router and connection.
2. The account form sends credentials through Supabase Auth.
3. loadProfile() retrieves the authenticated account's role.
4. router.js picks an allowed screen, layout.js renders the sidebar.
5. User submits a form; events.js dispatches the action; database.js sends the permitted query.
6. Supabase RLS and constraints determine whether the request succeeds.
7. The page re-renders using database results.

For the demo checkout: select a plan, simulate scan, choose outcome, show pending membership, then approve as admin. No real payment occurs. For attendance: staff select a member and record a visit; the pass is decorative, not a real QR scanner. Cross-role screens update on refresh, not via live subscriptions.

## 6. Verification and limitations
Module syntax and 28 local screen-render checks were performed against fictional fixture records. This does not prove full authenticated production operation or actual email delivery. The main branch and production site were left unchanged. Existing Supabase SQL has already been applied; do not rerun it against the existing database.
