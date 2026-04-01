import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { readFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { authRouter } from "./routes/auth.js";
import { updatesRouter } from "./routes/updates.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === "production";
const clientDist = join(__dirname, "..", "client", "dist");

const app = express();
// Relaxed CSP so Vite/React assets work reliably when self-hosted
app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
    credentials: true,
  })
);
app.use(express.json({ limit: "512kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/portfolio", async (req, res) => {
  try {
    const lang = req.query.lang === "es" ? "es" : "en";
    const filename = lang === "es" ? "portfolio.es.json" : "portfolio.json";
    let path = join(__dirname, "data", filename);
    let raw;
    try {
      raw = await readFile(path, "utf8");
    } catch {
      if (lang === "es") {
        path = join(__dirname, "data", "portfolio.json");
        raw = await readFile(path, "utf8");
      } else {
        throw new Error("missing");
      }
    }
    res.type("json").send(raw);
  } catch {
    res.status(500).json({ error: "Failed to load portfolio" });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/updates", updatesRouter);

if (isProd) {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(join(clientDist, "index.html"));
  });
}

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
