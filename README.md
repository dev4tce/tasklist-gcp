# Todo (React + Express + PostgreSQL)

| Part     | Tech              | Location     | Port |
|----------|-------------------|--------------|------|
| Frontend | Vite + React      | `frontend/`  | 8001 |
| Backend  | Express (Node)    | `backend/`   | 4000 |
| Database | PostgreSQL 16     | `docker-compose.yml` | 5432 |

## Run
```bash
docker compose up -d          # database
cd backend && npm install && npm start
cd frontend && npm install && npm run dev   # http://localhost:8001
```

## API
`GET /api/todos` · `POST /api/todos {title}` · `PATCH /api/todos/:id {done?, title?}` · `DELETE /api/todos/:id`

The frontend dev server proxies `/api` to the backend (see `frontend/vite.config.js`).
Backend config: `DATABASE_URL` (default `postgres://todo:todo@localhost:5432/todo`), `PORT` (default 4000).
