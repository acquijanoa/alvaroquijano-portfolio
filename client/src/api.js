const base = "";

export async function fetchUpdates() {
  const r = await fetch(`${base}/api/updates`);
  if (!r.ok) throw new Error("Failed to load updates");
  return r.json();
}

export function getToken() {
  return localStorage.getItem("admin_token");
}

export function setToken(token) {
  if (token) localStorage.setItem("admin_token", token);
  else localStorage.removeItem("admin_token");
}

export async function login(password) {
  const r = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Login failed");
  return data;
}

export async function createUpdate(title, body) {
  const r = await fetch(`${base}/api/updates`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ title, body }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Save failed");
  return data;
}

export async function deleteUpdate(id) {
  const r = await fetch(`${base}/api/updates/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!r.ok) {
    const data = await r.json().catch(() => ({}));
    throw new Error(data.error || "Delete failed");
  }
}

export async function editUpdate(id, title, body) {
  const r = await fetch(`${base}/api/updates/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ title, body }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Update failed");
  return data;
}
