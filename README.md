# Project Zippy

Minimal Node.js + React webapp. The server (Express) serves the built React app from `public/` and exposes small demo APIs. The React client supports Supabase Auth + Database for real data.

Quick start (local)

Install deps and start server:

```bash
cd projectzippy
npm install
npm start
```

Then open http://localhost:3000/

Docker (build & run)

Build the Docker image (multi-stage: builds the client and packages the server):

```bash
docker build -t projectzippy:latest .
```

Run the container:

```bash
docker run -p 3000:3000 projectzippy:latest
```

The app will be available at http://localhost:3000

Notes
- The React client is in `client/` (built into `public/` during the Docker build).
- Server endpoints:
	- GET / -> serves the React app
	- GET /api/message -> returns JSON message + timestamp
	- GET /health -> returns 'ok'
	- Demo in-memory endpoints (used only if Supabase is not configured):
		- GET/POST /api/clients
		- GET/POST /api/aircrafts
		- GET/POST /api/airports

Supabase (Auth + Database)

1) Create tables and policies

- Open the file `supabase.sql` and run it in the Supabase SQL editor. It creates `clients`, `aircrafts`, and `airports` tables with RLS policies that scope rows to the authenticated `user_id`.

2) Configure client environment

- Copy `client/.env.example` to `client/.env` and set:
	- `VITE_SUPABASE_URL`
	- `VITE_SUPABASE_ANON_KEY`
- Rebuild the client:
	- `cd client && npm install --legacy-peer-deps && npm run build`
	- Copy build to server public: `cp -r dist/* ../public/`

3) Sign up and sign in

- Use the UI’s auth bar (top of the app) to Sign up (email/password) and Sign in.
- When Supabase env vars are set, app data is loaded from Supabase; otherwise it falls back to in-memory demo endpoints.

Branding and UX

- The UI uses an aviation-inspired dark theme with cyan/violet accents. Tabs, cards, and inputs are styled for clarity and speed in ops contexts. Adjust tokens in `client/src/styles.css`.

