/**
 * Todo API (Express + PostgreSQL).
 *
 * Endpoints (all JSON):
 *   GET    /api/todos      -> list all todos, oldest first
 *   POST   /api/todos      -> create a todo        body: { title }
 *   PATCH  /api/todos/:id  -> update a todo        body: { done?, title? }
 *   DELETE /api/todos/:id  -> delete a todo
 *
 * Configuration (environment variables):
 *   DATABASE_URL  Postgres connection string
 *                 (default: postgres://todo:todo@localhost:5432/todo,
 *                  matching docker-compose.yml)
 *   PORT          HTTP port (default: 4000)
 */
import express from "express";
import cors from "cors";
import pg from "pg";

/** Shared connection pool; connections are reused across requests. */
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || "postgres://todo:todo@localhost:5432/todo",
});

// Create the table on startup if it doesn't exist, so no manual migration is needed.
await pool.query(`
  CREATE TABLE IF NOT EXISTS todos (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);

const app = express();
app.use(cors());         // allow the frontend (other origin/port) to call the API
app.use(express.json()); // parse JSON request bodies into req.body

/** List all todos, ordered by creation (id). */
app.get("/api/todos", async (_req, res) => {
  const { rows } = await pool.query("SELECT id, title, done FROM todos ORDER BY id");
  res.json(rows);
});

/**
 * Create a todo. Responds 201 with the new row,
 * or 400 if the title is missing/blank.
 */
app.post("/api/todos", async (req, res) => {
  const title = (req.body.title || "").trim();
  if (!title) return res.status(400).json({ error: "title required" });
  // Parameterised query ($1) prevents SQL injection.
  const { rows } = await pool.query(
    "INSERT INTO todos (title) VALUES ($1) RETURNING id, title, done", [title]);
  res.status(201).json(rows[0]);
});

/**
 * Partially update a todo. Only fields present in the body change:
 * COALESCE keeps the existing value when the parameter is NULL, and
 * NULLIF(TRIM(...), '') ignores blank titles.
 * Responds 404 if no todo has that id.
 */
app.patch("/api/todos/:id", async (req, res) => {
  const { done, title } = req.body;
  const { rows } = await pool.query(
    `UPDATE todos SET done = COALESCE($2, done), title = COALESCE(NULLIF(TRIM($3), ''), title)
     WHERE id = $1 RETURNING id, title, done`,
    [req.params.id, typeof done === "boolean" ? done : null, typeof title === "string" ? title : null]);
  if (!rows.length) return res.status(404).json({ error: "not found" });
  res.json(rows[0]);
});

/** Delete a todo. Always 204, even if the id didn't exist (idempotent). */
app.delete("/api/todos/:id", async (req, res) => {
  await pool.query("DELETE FROM todos WHERE id = $1", [req.params.id]);
  res.status(204).end();
});

/** Fallback error handler: log details server-side, return a generic message. */
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "server error" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
