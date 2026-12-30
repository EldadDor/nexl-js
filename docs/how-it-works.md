# nexl-js — How It Works

## What It Is

nexl is a self-hosted configuration server. Configuration is written in plain JavaScript files ("nexl scripts"), stored on the server's file system, and exposed over HTTP using a custom expression language. Clients query those files via REST to retrieve JSON or XML values.

---

## Architecture

```
Browser (Angular SPA)
        │  HTTP
        ▼
Node.js / Express server  (bin/nexl)
        │
        ├── backend/api/          ← auth, config, storage, versioning
        ├── backend/routes/       ← REST route handlers
        └── ~/.nexl/
            ├── app-data/         ← settings.js, users.js, admins.js, permissions.js
            ├── storage/          ← user-created .js nexl script files
            └── app-data/nexl-data.db  ← SQLite revision history
```

The compiled Angular app is served as static files from `site/nexl/site/` by the same Express process — no separate web server needed.

---

## Requirements

| Requirement | Version |
|-------------|---------|
| Node.js | ≥ 6 (dev: v24) |
| npm | any recent version |

No database setup needed — SQLite is embedded. No separate frontend server is needed in production.

---

## Running the Server

```bash
# Install backend dependencies (once)
npm install

# Start the server
npm run nexl
# or: node ./bin/nexl
```

Default URL: **http://localhost:8080**

App data is created automatically in `~/.nexl/` on first run, including the default admin user.

---

## Building the Frontend

The Angular frontend lives in `frontend/` and must be compiled separately. The build output goes directly into `site/nexl/site/` which the Express server already serves.

```bash
cd frontend

# Install frontend dependencies (once)
npm install

# Compile (production build)
npm run build
```

The build command is:
```
ng build --prod --base-href /nexl/site/ --output-path ../site/nexl/site
```

> **After any frontend change, rebuild and restart the server.**

---

## Development Workflow

1. Edit backend files in `backend/` → restart server (`node ./bin/nexl`)
2. Edit frontend files in `frontend/src/` → run `npm run build` in `frontend/`, then refresh browser
3. No watch/hot-reload is configured — the build is always a full production compile

---

## Key Ports & Paths

| Item | Default |
|------|---------|
| HTTP port | 8080 |
| App data dir | `~/.nexl/app-data/` |
| Script storage | `~/.nexl/storage/` |
| SQLite DB | `~/.nexl/app-data/nexl-data.db` |
| Compiled frontend | `site/nexl/site/` |
