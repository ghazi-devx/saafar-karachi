# Saaf Karachi

A mobile-first community app for reporting waste, organizing volunteer cleanups, and finding water and shade around Karachi.

## Project structure

```bash
saaf-karachi/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── .env.example
│   └── vite.config.js
├── backend/
│   ├── src/
│   ├── supabase/
│   ├── package.json
│   └── .env.example
├── package.json
└── README.md
```

`frontend/` contains the React/Vite app and `backend/` contains the Express/Supabase API. The root `package.json` is only a convenience runner.

## Run locally

Install dependencies for the workspace runner and each app:

```bash
npm install
npm install --prefix frontend
npm install --prefix backend
npm run dev
```

The frontend is at `http://localhost:5173` and the Express API is at `http://localhost:4000`. To start them separately, run `npm run dev:frontend` and `npm run dev:backend` from the project root.

Copy `backend/.env.example` to `backend/.env`, then add the Supabase project URL, service-role key, and anon key. Run `backend/supabase/setup.sql` in the Supabase SQL Editor. Copy `frontend/.env.example` to `frontend/.env.local` and set `VITE_GEMINI_API_KEY` to enable optional Gemini analysis.

## GitHub Pages deployment

The GitHub Actions workflow in `.github/workflows/deploy-pages.yml` builds and publishes the frontend to GitHub Pages after each push to `main`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. GitHub Pages hosts only the static frontend; without a separately hosted backend configured through `VITE_API_URL`, the deployed app uses local browser storage and demo authentication. Keep `backend/.env` private; it is ignored by Git.

## Install as an app

The frontend is a Progressive Web App (PWA). Build and serve it over HTTPS (or localhost), then use **Install app** in the navigation. On iPhone/iPad, open the browser Share menu and choose **Add to Home Screen**. The app shell is cached for offline launch; maps, weather, Gemini, and backend requests still require connectivity.

## Storage and fallback

When Supabase is configured, reports, complaints, cooling points, and status changes use the Express + Supabase backend and public Storage buckets. The browser keeps a local copy for offline/demo fallback. If the backend is unavailable, the app continues to work with browser localStorage.

## Pages

- `/` — Home and community impact
- `/report` — Garbage report form
- `/board` — Volunteer cleanup board and map
- `/cooling` — Water and shade points
- `/impact` — Impact dashboard and leaderboard
- `/budget` — Manhole-cover, pipe, wage, and town-wise budget estimates
- Floating Saaf Guide chatbot — answers common questions about reports, complaints, budget, cleanups, cooling points, accounts, and app installation
- `/complaints` — Accountability complaints and service ratings
- `/instructions` — Urdu/Roman-Urdu guidance for creating reports and complaints
- `/signup` — Create an account with name, email, and a 9-character password
- `/login` — Log in to the existing account

The complaints page records a responsible team/person, area, service category, evidence, and a 1–5 rating; it shows team rating averages and lets users filter or mark issues resolved. With Supabase configured, complaints are shared through the backend and stored in the database; otherwise they remain in browser localStorage as a demo fallback.

## Features

- Submit a cleanup report with a required photo, optional browser GPS coordinates, and a manually entered neighborhood such as Naya Nazimabad or North Nazimabad.
- Claim open reports and mark claimed reports done; a volunteer name is saved locally in the browser.
- Filter the live board by status and view geolocated reports alongside seeded water/shade markers on OpenStreetMap.
- Fetch Karachi's current temperature from Open-Meteo, with a visible offline estimate if the request fails.
- Optionally analyze the selected photo with Gemini 2.5 Flash. The recyclable-items result is saved with the report.
- See live demo-ready neighborhood heat zones, grouped cleanup missions, volunteer points, estimated impact metrics, and an external multi-stop cleanup route.
