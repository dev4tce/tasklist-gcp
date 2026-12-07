/**
 * Todo API (Express, JSON-file storage).
 *
 * Endpoints (all JSON):
 *   GET    /api/todos      -> list all todos, oldest first
 *   POST   /api/todos      -> create a todo        body: { title }
 *   PATCH  /api/todos/:id  -> update a todo        body: { done?, title? }
 *   DELETE /api/todos/:id  -> delete a todo
 *
 * Storage: todos are kept in backend/todos.json (created on first write).
 * Simple and dependency-free, but not safe for concurrent writers or
 * multiple server instances.
 *
 * Configuration: PORT env var (default 4000).
 */
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB = path.join(__dirname, "todos.json");

/** Read all todos from disk ([] if the file doesn't exist yet). */
const load = () => (fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8")) : []);
/** Write the full todo list back to disk. */
const save = (todos) => fs.writeFileSync(DB, JSON.stringify(todos, null, 2));

const app = express();
app.use(cors());         // allow the frontend (other origin/port) to call the API
app.use(express.json()); // parse JSON request bodies into req.body

/** List all todos. */
app.get("/api/todos", (_req, res) => res.json(load()));

/**
 * Create a todo. Responds 201 with the new todo,
 * or 400 if the title is missing/blank. The id is a timestamp (unique enough here).
 */
app.post("/api/todos", (req, res) => {
  const title = (req.body.title || "").trim();
  if (!title) return res.status(400).json({ error: "title required" });
  const todos = load();
  const todo = { id: Date.now(), title, done: false };
  todos.push(todo);
  save(todos);
  res.status(201).json(todo);
});

/**
 * Partially update a todo: only `done` (boolean) and a non-blank `title`
 * are applied. Responds 404 if no todo has that id.
 */
app.patch("/api/todos/:id", (req, res) => {
  const todos = load();
  const todo = todos.find((t) => t.id === Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "not found" });
  if (typeof req.body.done === "boolean") todo.done = req.body.done;
  if (typeof req.body.title === "string" && req.body.title.trim()) todo.title = req.body.title.trim();
  save(todos);
  res.json(todo);
});

/** Delete a todo. Always 204, even if the id didn't exist (idempotent). */
app.delete("/api/todos/:id", (req, res) => {
  save(load().filter((t) => t.id !== Number(req.params.id)));
  res.status(204).end();
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
