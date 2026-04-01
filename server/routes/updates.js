import { Router } from "express";
import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { nanoid } from "nanoid";
import { requireAuth } from "../middleware/auth.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const storePath = join(__dirname, "..", "data", "updates.json");

async function readStore() {
  const raw = await readFile(storePath, "utf8");
  return JSON.parse(raw);
}

async function writeStore(data) {
  await writeFile(storePath, JSON.stringify(data, null, 2), "utf8");
}

export const updatesRouter = Router();

updatesRouter.get("/", async (_req, res) => {
  try {
    const { updates } = await readStore();
    const sorted = [...updates].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    res.json({ updates: sorted });
  } catch (e) {
    res.status(500).json({ error: "Failed to load updates" });
  }
});

updatesRouter.post("/", requireAuth, async (req, res) => {
  const { title, body } = req.body ?? {};
  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "title is required" });
  }
  if (!body || typeof body !== "string" || !body.trim()) {
    return res.status(400).json({ error: "body is required" });
  }

  try {
    const data = await readStore();
    const item = {
      id: nanoid(12),
      title: title.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    };
    data.updates.unshift(item);
    await writeStore(data);
    res.status(201).json(item);
  } catch {
    res.status(500).json({ error: "Failed to save update" });
  }
});

updatesRouter.put("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { title, body } = req.body ?? {};

  try {
    const data = await readStore();
    const idx = data.updates.findIndex((u) => u.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Not found" });
    }
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ error: "title must be non-empty" });
      }
      data.updates[idx].title = title.trim();
    }
    if (body !== undefined) {
      if (typeof body !== "string" || !body.trim()) {
        return res.status(400).json({ error: "body must be non-empty" });
      }
      data.updates[idx].body = body.trim();
    }
    data.updates[idx].updatedAt = new Date().toISOString();
    await writeStore(data);
    res.json(data.updates[idx]);
  } catch {
    res.status(500).json({ error: "Failed to update" });
  }
});

updatesRouter.delete("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const data = await readStore();
    const next = data.updates.filter((u) => u.id !== id);
    if (next.length === data.updates.length) {
      return res.status(404).json({ error: "Not found" });
    }
    data.updates = next;
    await writeStore(data);
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete" });
  }
});
