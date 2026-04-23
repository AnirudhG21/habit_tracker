## Daily HQ (local-first)

Daily HQ is a self-hosted, local-first web app for daily priorities, quick-capture inbox, notes, and habit streaks.

### What you get
- **One URL**: `http://localhost:8080`
- **Accounts**: register/login (JWT)
- **Dashboard**: priorities, inbox items, notes, habits (streaks)
- **Postgres storage**: easy to backup and migrate later
- **Docker Compose**: one command to run everything

### Run it (recommended)
1. Ensure Docker Desktop is running.
2. From this folder:

```bash
docker compose up --build
```

3. Open `http://localhost:8080`

### Environment
Copy the example env (optional; defaults work out of the box):

```bash
cp .env.example .env
```

### Dev notes
- **Reverse proxy**: Caddy serves the frontend and proxies `/api/*` to the backend.
- **API docs**: `http://localhost:8080/api/docs`

