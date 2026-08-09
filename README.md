# Ledgerly — Personal Expense Tracker

A full-stack expense tracker: React (Vite) frontend, Node/Express backend, MongoDB database, JWT auth.

## Folder structure

```
expense-tracker/
├── backend/
│   ├── config/db.js
│   ├── models/User.js
│   ├── models/Expense.js
│   ├── middleware/auth.js
│   ├── routes/auth.js
│   ├── routes/expenses.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── pages/ (Login, Register, Dashboard)
    │   ├── components/ (ExpenseForm, ExpenseList, ExpenseChart)
    │   ├── context/AuthContext.jsx
    │   ├── api.js, App.jsx, main.jsx, index.css
    ├── index.html
    ├── package.json
    └── .env.example
```

## Features

- Register / login with JWT auth, passwords hashed with bcrypt
- Add / edit / delete expenses with category, date, notes
- Monthly view with a running total, budget, and remaining balance
- Category breakdown pie chart (Recharts)
- Each user only ever sees their own data

## 1. Run it locally

### Backend

```bash
cd backend
npm install
cp .env.example .env    # then fill in MONGO_URI and JWT_SECRET
npm run dev              # starts on http://localhost:5000
```

Get a free `MONGO_URI` from MongoDB Atlas (see deployment steps below) — you need this even for local dev, or run a local MongoDB instance instead and point `MONGO_URI` at `mongodb://localhost:27017/expense-tracker`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:5000/api
npm run dev              # starts on http://localhost:5173
```

Open http://localhost:5173, register an account, and start adding expenses.

---

## 2. Free deployment — recommended stack

| Layer     | Platform            | Why |
|-----------|----------------------|-----|
| Database  | MongoDB Atlas (Free M0 tier) | 512MB free forever, no card required |
| Backend   | Render (Free Web Service)     | Free Node hosting, auto-deploys from GitHub |
| Frontend  | Vercel (Free Hobby tier)      | Best-in-class free static/React hosting, instant CDN |

This combo costs $0/month and is the most reliable free path for a MERN-style app in 2026. (Render's free tier does spin down after 15 minutes idle and takes ~30–50s to wake up on the next request — fine for a personal project.)

### Step A — Push code to GitHub

```bash
cd expense-tracker
git init
git add .
git commit -m "Initial commit: expense tracker"
gh repo create expense-tracker --public --source=. --push
# or create a repo on github.com and:
# git remote add origin <your-repo-url>
# git push -u origin main
```

### Step B — Database: MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a new **free M0 cluster** (pick a region close to you).
3. Under **Database Access**, create a database user with a username/password.
4. Under **Network Access**, add IP `0.0.0.0/0` (allow access from anywhere) so Render can connect.
5. Click **Connect → Drivers**, copy the connection string, it looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Append your database name before the `?`: `.../expense-tracker?retryWrites=true...`

### Step C — Backend: Render

1. Go to https://render.com and sign up (free, GitHub login is easiest).
2. Click **New → Web Service**, connect your GitHub repo.
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. Add environment variables (Render dashboard → Environment):
   - `MONGO_URI` = your Atlas connection string
   - `JWT_SECRET` = any long random string
   - `CLIENT_ORIGIN` = your Vercel URL (you'll add this after Step D, e.g. `https://ledgerly.vercel.app`)
5. Deploy. Render gives you a URL like `https://ledgerly-api.onrender.com`.

### Step D — Frontend: Vercel

1. Go to https://vercel.com and sign up with GitHub.
2. Click **Add New → Project**, import your repo.
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite (auto-detected)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add environment variable:
   - `VITE_API_URL` = `https://ledgerly-api.onrender.com/api` (your Render URL + `/api`)
5. Deploy. Vercel gives you a URL like `https://ledgerly.vercel.app`.

### Step E — Connect the two

1. Go back to Render → your backend service → Environment, set `CLIENT_ORIGIN` to your real Vercel URL.
2. Redeploy the backend (Render redeploys automatically when you save env vars).
3. Visit your Vercel URL, register a new account, and confirm you can add/view expenses.

### Alternative free platforms

- **Railway** — generous free trial credit, one-click Node + Mongo, good alternative to Render if you don't mind the credit-based free tier instead of an always-free tier.
- **Fly.io** — free allowance for small apps, more setup (Dockerfile-based), better if you want the backend to stay "warm" without Render's cold starts.
- **Netlify** — same tier as Vercel for the frontend if you prefer it.
- **MongoDB Atlas** has no real substitute at this price/reliability for a free managed database — stick with it unless you want to self-host MongoDB.

## Notes on going further

- Swap `alert`/`confirm` calls for nicer modals if you want a more polished feel.
- Add pagination if a user's expense list grows large.
- Add category-level budgets, recurring expenses, or CSV export as next features.
