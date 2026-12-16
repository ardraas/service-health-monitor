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

## Tech stack

- **MongoDB** with Mongoose
- **Express.js** and **Node.js**
- **React** (Vite), Axios, Recharts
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
MONGO_URI=your_mongodb_connection_string_here
```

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

Open http://localhost:5173. The server prints "MongoDB connected" and "Scheduler started" when it is ready.

## Screenshots

TODO: save screenshots in a `docs/` folder and link them here.

![Dashboard](docs/dashboard.png)

## Testing

TODO: describe your tests once written (Jest and Supertest). Until then, summarize the manual testing you did, for example:

- Invalid URL, empty name, and out-of-range interval are rejected with an error message
- Valid monitor appears on the dashboard and is checked
- "Check now" adds a new result
- Deleting a monitor removes it from the database (confirmed after page refresh)
- Stopping the backend shows an error message instead of a blank page

## Known limitations

- No edit feature (monitors can only be added or deleted)
- No user login, so all monitors are shared
- No rate limiting on the API
- TODO: do checks resume after a server restart? State what actually happens.
- Check history is not pruned, so it grows over time
- TODO: add anything else you notice

## AI development experience (Code0)

TODO: write this after actually using Code0. Don't fill it in with tasks that didn't happen.

For each of 3-5 tasks, record:

1. **Task:** what you used Code0 for
2. **What I asked / what it produced**
3. **What I verified or fixed myself**
4. **Outcome:** what ended up in the repo

## Author

Ardra A S