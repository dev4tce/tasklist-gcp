import { useEffect, useState } from "react";
import "./App.css";

/** fetch() wrapper that always sends/accepts JSON. */
const API_BASE = import.meta.env.VITE_API_URL || "";

const api = (url, opts) =>
  fetch(API_BASE + url, { headers: { "Content-Type": "application/json" }, ...opts });
/**
 * Todo list UI. State lives in the backend; this component keeps a local
 * copy (`todos`) and updates it after each successful API call.
 */
export default function App() {
  /** @type {[{id:number,title:string,done:boolean}[], Function]} */
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState(""); // controlled value of the "add" input

  // Load existing todos once, when the component first mounts.
  useEffect(() => {
    api("/api/todos").then((r) => r.json()).then(setTodos);
  }, []);

  /** Create a todo from the input and append it to the list. */
  const add = async (e) => {
    e.preventDefault(); // stop the form from reloading the page
    if (!title.trim()) return;
    const r = await api("/api/todos", { method: "POST", body: JSON.stringify({ title }) });
    setTodos([...todos, await r.json()]);
    setTitle("");
  };

  /** Flip a todo's done flag and replace it with the server's version. */
  const toggle = async (t) => {
    const r = await api(`/api/todos/${t.id}`, { method: "PATCH", body: JSON.stringify({ done: !t.done }) });
    const updated = await r.json();
    setTodos(todos.map((x) => (x.id === t.id ? updated : x)));
  };

  /** Delete a todo on the server, then drop it from the local list. */
  const remove = async (id) => {
    await api(`/api/todos/${id}`, { method: "DELETE" });
    setTodos(todos.filter((x) => x.id !== id));
  };

  return (
    <main className="app">
      <h1>Todo</h1>
      <form onSubmit={add}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" />
        <button>Add</button>
      </form>
      <ul>
        {todos.map((t) => (
          <li key={t.id} className={t.done ? "done" : ""}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
              <span>{t.title}</span>
            </label>
            <button onClick={() => remove(t.id)} aria-label="Delete">✕</button>
          </li>
        ))}
      </ul>
      {todos.length === 0 && <p className="empty">Nothing to do 🎉</p>}
    </main>
  );
}
