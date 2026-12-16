# 120-Day RHEL, DevOps and IBM VPC Roadmap Tracker

Your Excel roadmap (120 days, 8 phases) as a web app. You mark each day Not started, In progress, Completed or Needs revision, write private notes, see progress per phase and export back to Excel.

- **Frontend:** React (Vite). The whole roadmap is bundled in the app, so it works instantly even when the server is asleep.
- **Backend:** Python FastAPI. It stores only your status and notes.
- **Database:** SQLite locally, free Postgres on Neon in production.
- **Security:** anyone can see the roadmap and statuses. Only someone with your `EDIT_KEY` can change progress, read notes or export.

The site has two parts: the roadmap tracker (home page) and the RHEL lessons and security course at `/academy/` (button "Lessons").

## Run locally

```bash
# terminal 1: backend
cd backend
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
EDIT_KEY=mysecret uvicorn main:app --reload --port 8000

# terminal 2: frontend
cd frontend
npm install
npm run dev          # open http://localhost:5173, click "Edit key", type: mysecret
```

## Host it free (about 15 minutes)

You need a GitHub account (public repo is fine). The repo contains no secrets.

### 1. Database: Neon (free Postgres)
1. Sign up at neon.tech, create a project.
2. Copy the connection string (`postgresql://...?sslmode=require`). This is your `DATABASE_URL`.
Do not use SQLite or Render's free Postgres in production: SQLite files are wiped on redeploy, and Render's free Postgres expires after 30 days.

### 2. Backend: Render (free web service)
1. Push this folder to a GitHub repo, for example `Server-Academy`.
2. On render.com choose New, Blueprint, select the repo. It reads `render.yaml`.
3. Set the three variables when asked:
   - `DATABASE_URL`: the Neon string
   - `EDIT_KEY`: a long random secret only you know
   - `CORS_ORIGINS`: your frontend address without a path, for example `https://santhoshlfhss009.github.io`
4. Deploy. Your API URL looks like `https://roadmap-api.onrender.com`. Check `/api/health`.

Free tier note: Render puts the service to sleep after about 15 minutes without visits. The first request then takes 30 to 60 seconds. The app shows a "waking up" message and the roadmap stays usable meanwhile.

### 3. Frontend: GitHub Pages (free)
1. In the repo: Settings, Pages, Source: **GitHub Actions**.
2. Settings, Secrets and variables, Actions, Variables tab, New repository variable:
   `VITE_API_URL` = your Render URL (no trailing slash).
3. Push to `main`. The workflow `.github/workflows/pages.yml` builds and publishes.
4. Your site: `https://santhoshlfhss009.github.io/Server-Academy/`.

Netlify, Vercel or Cloudflare Pages work too: root directory `frontend`, build `npm run build`, output `dist`, environment variable `VITE_API_URL`.

### 4. First use
Open the site, click **Edit key**, enter your `EDIT_KEY`. It is saved in that browser only. Open a day to change status and notes.


## Keep it online 24 hours a day for the 4 months (still free)

Only one part can sleep: the Render backend (it sleeps after 15 minutes without traffic, per Render's docs). The website on GitHub Pages is static and always on, and the roadmap is bundled in it, so the roadmap itself never goes down.

1. **Primary keep-alive: UptimeRobot (free).** Free plan = 50 monitors, checks every 5 minutes, personal use is allowed.
   - Add New Monitor, type HTTP(s), URL `https://YOUR-API.onrender.com/api/health`, interval 5 minutes.
   - Add your email for alerts so you know if the API is ever down.
2. **Backup keep-alive: GitHub Actions.** `.github/workflows/keepalive.yml` pings every 10 minutes using the `VITE_API_URL` variable. GitHub switches off scheduled workflows on a public repo after 60 days with no activity, so make any small commit about every 6 weeks, or re-enable it in the Actions tab.
3. **Hours check.** Render gives 750 free instance hours per month. One service awake all month uses 720 to 744 hours, so keep only ONE free Render service in your account (a second one would run you over the limit and Render suspends free services until next month).
4. **Database.** Neon free: 1 GB storage (this app uses a few KB), compute sleeps after 5 minutes and wakes in a fraction of a second, and Neon does not pause projects for inactivity. The health ping does not touch the database, so it uses almost no compute hours.
5. **Backup.** Once a week click **Export Excel** and keep the file. Do not rely on one free database for 4 months of notes.
6. **Be honest about the limit.** Keep-alive pinging is a workaround, not a guarantee. Render could change its free tier. If you ever need a guaranteed no-sleep server, Render's paid Starter plan does not spin down. If that happens, the app still shows your last known statuses from the browser cache and the full roadmap.

### 4-month schedule helper
Click "set start date" at the top of the app. It shows which day you should be on today (out of 120) and whether you are ahead or behind.

## Files
```
backend/main.py          API (progress, export)
backend/days.json        the 120 days from your Excel file
frontend/src/App.jsx     the UI
frontend/src/data/days.json   same roadmap bundled in the UI
render.yaml              Render blueprint
.github/workflows/pages.yml   GitHub Pages deploy
```

## Safety
- Never commit `EDIT_KEY` or `DATABASE_URL`; set them only in Render.
- Notes are private (need the key) but the roadmap and statuses are public. Do not put company IPs, domains or passwords in notes.
