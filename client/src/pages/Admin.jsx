import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchUpdates,
  login,
  setToken,
  getToken,
  createUpdate,
  deleteUpdate,
  editUpdate,
} from "../api.js";

export default function Admin() {
  const [password, setPassword] = useState("");
  const [token, setTokenState] = useState(getToken());
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUpdates();
      setUpdates(data.updates ?? []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) load();
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const { token: t } = await login(password);
      setToken(t);
      setTokenState(t);
      setPassword("");
    } catch (e) {
      setError(e.message);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setTokenState(null);
    setUpdates([]);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await createUpdate(title, body);
      setTitle("");
      setBody("");
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this update?")) return;
    setError(null);
    try {
      await deleteUpdate(id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const startEdit = (u) => {
    setEditingId(u.id);
    setEditTitle(u.title);
    setEditBody(u.body);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditBody("");
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await editUpdate(editingId, editTitle, editBody);
      cancelEdit();
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <Link to="/" className="admin-back">
          ← Back to site
        </Link>
        <h1>Admin</h1>
        <p className="muted">Post portfolio updates (visible on the home page).</p>
      </header>

      {!token ? (
        <form className="admin-form card" onSubmit={handleLogin}>
          <label htmlFor="pw">Password</label>
          <input
            id="pw"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary">
            Sign in
          </button>
        </form>
      ) : (
        <>
          <div className="admin-toolbar">
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>
              Sign out
            </button>
          </div>

          <form className="admin-form card" onSubmit={handleCreate}>
            <h2>New update</h2>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Paper accepted, new preprint, talk at …"
            />
            <label htmlFor="body">Body</label>
            <textarea
              id="body"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              placeholder="Short professional note for visitors."
            />
            <button type="submit" className="btn btn-primary">
              Publish
            </button>
          </form>

          <section className="admin-list">
            <h2>Published updates</h2>
            {loading && <p className="muted">Loading…</p>}
            {error && <p className="form-error">{error}</p>}
            <ul className="admin-updates">
              {updates.map((u) => (
                <li key={u.id} className="card admin-update-item">
                  {editingId === u.id ? (
                    <form onSubmit={handleSaveEdit}>
                      <label className="sr-only" htmlFor={`et-${u.id}`}>
                        Title
                      </label>
                      <input
                        id={`et-${u.id}`}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        required
                      />
                      <label className="sr-only" htmlFor={`eb-${u.id}`}>
                        Body
                      </label>
                      <textarea
                        id={`eb-${u.id}`}
                        rows={4}
                        value={editBody}
                        onChange={(e) => setEditBody(e.target.value)}
                        required
                      />
                      <div className="admin-actions">
                        <button type="submit" className="btn btn-primary btn-sm">
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <time className="muted" dateTime={u.createdAt}>
                        {new Date(u.createdAt).toLocaleString()}
                      </time>
                      <h3>{u.title}</h3>
                      <p>{u.body}</p>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => startEdit(u)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(u.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
