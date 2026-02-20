# Backend

Minimal Node + Express backend for the Frontend.

Quick start
```
cd Backend
npm install
npm run dev
```

Endpoints
- `GET /api/health` — health check
- `POST /api/register` — register { email, password, name? }
- `GET /api/users` — list users (no passwords)

Notes
- This stores users in memory for development only.
