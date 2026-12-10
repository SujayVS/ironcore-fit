# IRONCORE FIT — Gym Membership Management System

Version 2.7, modular source edition. Static HTML, CSS and vanilla JavaScript + Supabase Auth/PostgreSQL. No Node server or build step required.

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
