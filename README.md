# Service Health Monitor

A MERN-stack app that monitors websites and APIs. Add an endpoint, and the backend checks it on a schedule, stores the result, and shows live status, uptime, response times, and a log of recent checks on a dashboard.

**Problem it solves:** small teams often find out a site or API is down from their users, not from a tool. This app tells them first.

## Features

- Add and delete monitors (name, URL, check interval of 1-60 minutes)
- Input validation (required fields, valid URL, interval range) with clear error messages
- Scheduled background checks on each monitor's interval
- Manual "Check now" button
- UP / DOWN status badge, uptime percentage, and latest result
- Response-time line chart (Recharts)
- Collapsible log of the 10 most recent checks (time, status, response time, HTTP code or error)
- Failed checks show the real error (for example `ENOTFOUND`) instead of a fake latency
- Dashboard auto-refreshes every 30 seconds
- Consistent JSON error responses from the API

## Live demo

**https://service-health-monitor.vercel.app/**

The frontend is hosted on Vercel and the API on Render's free plan, which sleeps after about 15 minutes without requests, so the first load may take around a minute. While it sleeps the background scheduler does not run, so automatic checks only happen while the service is awake. Opening the dashboard wakes it up.

## Tech stack

- **MongoDB** with Mongoose
- **Express.js** and **Node.js**
- **React** (Vite) and Recharts
- **node-cron** to run scheduled checks, **Axios** to make the HTTP requests
- **express-validator** for input validation
- **Jest** and **Supertest** for automated API tests

## Architecture

```
service-health-monitor/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── api.js           # Axios API calls + error helper
│       ├── App.jsx          # Dashboard, loads monitors, handles actions
│       └── components/
│           ├── MonitorForm.jsx
│           ├── MonitorCard.jsx
│           ├── ResponseChart.jsx
│           └── CheckLog.jsx
├── server/                  # Express backend
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── models/          # Monitor and CheckResult (Mongoose schemas)
│   │   ├── controllers/     # Request handlers
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Validation rules and central error handler
│   │   ├── services/        # pingService (runs one check), scheduler (node-cron)
│   │   ├── app.js           # Express app, importable by tests
│   │   └── server.js        # Connects DB, starts scheduler and HTTP server
│   ├── tests/               # Jest + Supertest tests
│   └── .env.example
└── README.md
```

**How it works:** the React client calls the Express REST API. The server stores monitors and check results in MongoDB. A scheduler pings each monitor's URL on its interval and saves a `CheckResult` (status, response time, status code, error). The client reads a monitor's history from the API to draw the badge, chart, and log.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/monitors` | List monitors |
| POST | `/api/monitors` | Create a monitor |
| PUT | `/api/monitors/:id` | Update a monitor (API only, no UI yet) |
| DELETE | `/api/monitors/:id` | Delete a monitor |
| POST | `/api/monitors/:id/check` | Run a check now |
| GET | `/api/monitors/:id/history` | Recent checks and uptime % |

## Setup and installation

**Prerequisites:** Node.js 18+, and a MongoDB database (local, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/ardraas/service-health-monitor.git
cd service-health-monitor

# Backend
cd server
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
# edit .env and set your MongoDB connection string

# Frontend
cd ../client
npm install
```

### Environment variables (`server/.env`)

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
MONGO_URI_TEST=your_test_database_connection_string
```

`MONGO_URI_TEST` must point to a **different database** from `MONGO_URI` (for example `healthmonitor_test`), because the tests delete data. The test setup refuses to run if the two are the same.

## Running the app

Use two terminals.

```bash
# Terminal 1: backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2: frontend (http://localhost:5173)
cd client
npm run dev
```

Once both servers are running, open `http://localhost:5173` in your browser (this address only works on your own machine). The server prints "MongoDB connected" and "Scheduler started" when it is ready.

## Deployment

- **Database:** MongoDB Atlas (free tier)
- **Backend:** Render web service, root directory `server`, build `npm install`, start `npm start`, environment variables `MONGO_URI` and `NODE_VERSION=22`
- **Frontend:** Vercel, root directory `client`, environment variable `VITE_API_URL` set to the Render URL plus `/api`

## Screenshots

![Dashboard](docs/dashboard.png)

## Testing

The backend has **33 automated tests** (Jest + Supertest) in `server/tests/`:

| File | Tests | What it covers |
|---|---|---|
| `monitor.test.js` | 2 | Creating a monitor (201) and rejecting an invalid URL (400) |
| `monitor.crud.test.js` | 16 | Validation edge cases, defaults and persistence, malformed vs unknown IDs, list order, delete with cascade |
| `monitor.check.test.js` | 15 | Check endpoint (UP/DOWN classification, saved results), error fallback, history and uptime % |

### Run the tests

```bash
cd server
npm test
```

### How the tests work

- **Isolated database:** tests use `MONGO_URI_TEST`, a separate database from the real one. The setup refuses to run if it is missing or equal to `MONGO_URI`, because the tests delete data. Every test starts from an empty database.
- **No internet needed for checks:** the HTTP call in `pingService` is mocked with `jest.mock('axios')`, so tests can simulate a 200, a 500 or a network failure on demand and run fast and repeatably.
- **No server needed:** Supertest sends requests straight into the Express `app` (which is exported separately from `server.js`), so tests never start the scheduler or open a port.
- **Boundaries are tested on both sides:** interval 0, 1, 60 and 61; HTTP 399 (UP) and 400 (DOWN).

### A bug the tests found

The first version of the URL validator accepted `ftp://example.com`, but the pinger only makes HTTP requests, so such a monitor could never work. A test for it failed, and the fix was to restrict the rule to `http` and `https`.

### Not covered by automated tests

The scheduler's timing logic and the React frontend were tested manually only:

- Invalid URL, empty name and out-of-range interval show an error message
- A valid monitor appears on the dashboard and is checked
- "Check now" adds a new result
- Deleting a monitor removes it, confirmed after a page refresh
- Stopping the backend shows an error message instead of a blank page

## Known limitations

- No edit feature (monitors can only be added or deleted)
- No user login, so all monitors are shared
- No rate limiting on the API
- Check history is not pruned, so it grows over time
- Scheduling runs inside the API process once per minute, so timing is minute-level. After a restart the cron job is re-registered and overdue monitors are picked up on the next tick; checks missed while the server was off are not made up.
- Running several server instances would check each monitor several times.
- On the free hosting plan the server sleeps when idle, which pauses the scheduler. Moving the scheduler to a separate always-on worker would fix this.
- `client/package.json` contains an `overrides` block that swaps Vite's native build tools (`rollup`, `esbuild`) for WebAssembly versions. I added it because my Windows laptop's security policy blocked the native binaries. On other machines it can be removed.
- The CORS policy allows all origins, which is fine for a demo but should be restricted to the frontend's domain in production.

## AI development experience (Code0)

I used the Code0 VS Code extension from the testing phase onward, mainly as a reviewer: I asked it to read my code and tests and point out gaps, then I checked each point against the code myself. The earlier parts of the app (backend CRUD, scheduler, React UI) were built before I set up Code0, with help from a general AI assistant; I wrote and tested the code and can explain it. Code0 needs the GitHub Copilot CLI installed and signed in, which I had to set up before it would run. Full notes are in [`code0-notes.md`](code0-notes.md).

### Task 1: Reviewing my first API tests
- **Asked:** which edge cases are missing from `monitor.test.js`.
- **Produced:** a list of gaps: validation boundaries, defaults, ID handling, list/delete, check-now behaviour, history.
- **I verified/changed:** I kept the cases that matched my code and turned them into tests. My `ftp://` test failed, which exposed that the validator accepted a protocol the pinger can't use. I fixed it. Code0 also searched the wrong folder first, and one point (test database "coverage risk") was too vague to use.
- **Outcome:** `monitor.crud.test.js` (16 tests) and an http/https-only URL rule.

### Task 2: Reviewing the check-endpoint tests against `pingService`
- **Asked:** which `pingService` branches my check tests don't cover.
- **Produced:** missing status boundaries, the error-message fallback, saved state after failures, response time, a save failure.
- **I verified/changed:** I compared each point with the code. One was overstated (the network-failure test already checked the saved result). I skipped asserting axios's `timeout` setting, since that tests implementation details rather than behaviour.
- **Outcome:** extra tests for 200/301/399/400/404/503, the `err.message` fallback, saved monitor state and a 500 on save failure (33 tests in total).

### Task 3: Understanding the scheduler and restarts
- **Asked:** how `scheduler.js` decides which monitors are due, and what happens on restart.
- **Produced:** an explanation of the once-a-minute cron tick and the `lastCheckedAt` comparison, plus limitations (minute precision, multiple instances, no catch-up of missed checks).
- **I verified/changed:** I read `scheduler.js` and `server.js` and confirmed the explanation matches: the cron job is registered again on startup and each monitor's `lastCheckedAt` is stored in MongoDB. I did not test a real restart. I also noted that Code0's "overlapping checks" concern is unlikely here, because requests time out after 10 seconds and the cron ticks every 60.
- **Outcome:** the scheduler limitations listed under Known limitations.

## Author

Ardra A S
