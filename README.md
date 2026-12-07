# Todo (React + Express)

| Part     | Tech              | Location     | Port |
|----------|-------------------|--------------|------|
| Frontend | Vite + React      | `frontend/`  | 8001 |
| Backend  | Express (Node)    | `backend/`   | 4000 |
| Storage  | JSON file         | `backend/todos.json` | — |

## Run
```bash
cd backend && npm install && npm start
cd frontend && npm install && npm run dev   # http://localhost:8001
```

## API
`GET /api/todos` · `POST /api/todos {title}` · `PATCH /api/todos/:id {done?, title?}` · `DELETE /api/todos/:id`

The frontend dev server proxies `/api` to the backend (see `frontend/vite.config.js`).
Backend config: `PORT` (default 4000). Todos are stored in `backend/todos.json`.
