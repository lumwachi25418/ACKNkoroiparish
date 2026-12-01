import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import express from "express";
import multer from "multer";
import pg from "pg";

const scrypt = promisify(scryptCallback);
const envPath = fileURLToPath(new URL("../.env", import.meta.url));
if (existsSync(envPath)) process.loadEnvFile(envPath);

const app = express();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const port = Number(process.env.PORT || process.env.API_PORT || 3001);
const uploadDir = fileURLToPath(new URL("../uploads/", import.meta.url));
const clientBuildDir = fileURLToPath(new URL("../dist/", import.meta.url));
const sessionCookie = "ack_parish_session";
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;
const allowedImageTypes = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);
const loginAttempts = new Map();
const configuredOrigins = (process.env.FRONTEND_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be configured before starting the API.");
}

app.disable("x-powered-by");
app.use((req, res, next) => {
  const origin = req.get("origin");
  const devOrigin = process.env.NODE_ENV !== "production"
    && origin
    && /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

  if (origin && (configuredOrigins.includes(origin) || devOrigin)) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Credentials", "true");
    res.set("Access-Control-Allow-Headers", "Content-Type, X-Requested-With");
    res.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.vary("Origin");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "32kb" }));
app.use("/uploads", express.static(uploadDir, { fallthrough: false, maxAge: "1d" }));

function isValidUploadUrl(value) {
  return typeof value === "string" && /^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(value);
}

async function removeUpload(url) {
  if (!isValidUploadUrl(url)) return;
  try {
    await unlink(join(uploadDir, url.slice("/uploads/".length)));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

function readCookie(req, name) {
  const prefix = `${name}=`;
  const cookie = (req.headers.cookie || "").split(";").map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : "";
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

async function requireAdmin(req, res, next) {
  if (req.get("x-requested-with") !== "XMLHttpRequest") {
    return res.status(403).json({ error: "Request could not be verified." });
  }
  const token = readCookie(req, sessionCookie);
  if (!token) return res.status(401).json({ error: "Please sign in to manage parish content." });

  try {
    const { rows } = await pool.query(
      `SELECT admins.id, admins.email
       FROM admin_sessions
       JOIN admins ON admins.id = admin_sessions.admin_id
       WHERE admin_sessions.token_hash = $1 AND admin_sessions.expires_at > NOW()`,
      [hashToken(token)],
    );
    if (!rows[0]) return res.status(401).json({ error: "Your session has expired. Please sign in again." });
    req.admin = rows[0];
    next();
  } catch (error) {
    next(error);
  }
}

function validateEvent(body) {
  const { title, description = "", location = "", starts_at, ends_at, poster_url = "" } = body || {};
  const startsAt = new Date(starts_at);
  const endsAt = new Date(ends_at);
  if (
    typeof title !== "string" || !title.trim() || title.length > 160
    || typeof description !== "string" || description.length > 5000
    || typeof location !== "string" || location.length > 240
    || typeof starts_at !== "string" || !starts_at
    || typeof ends_at !== "string" || !ends_at
    || typeof poster_url !== "string"
    || Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())
    || endsAt < startsAt
    || (poster_url && !isValidUploadUrl(poster_url))
  ) {
    return null;
  }
  return {
    title: title.trim(),
    description: description.trim(),
    location: location.trim(),
    startsAt,
    endsAt,
    posterUrl: poster_url,
  };
}

app.get("/api/health", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch (error) {
    next(error);
  }
});

app.get("/api/events", async (req, res, next) => {
  try {
    const status = req.query.status;
    if (status && !["upcoming", "past"].includes(status)) {
      return res.status(400).json({ error: "Event status must be upcoming or past." });
    }
    const { rows } = await pool.query(
      `SELECT id, title, description, location, starts_at, ends_at, poster_url,
              CASE WHEN ends_at < NOW() THEN 'past' ELSE 'upcoming' END AS status
       FROM events
       ${status === "past" ? "WHERE ends_at < NOW()" : status === "upcoming" ? "WHERE ends_at >= NOW()" : ""}
       ORDER BY ${status === "past" ? "starts_at DESC" : "starts_at ASC"}`,
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.get("/api/gallery", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, image_url, alt_text FROM gallery_images ORDER BY created_at DESC, id DESC",
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/login", async (req, res, next) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const now = Date.now();
  const attempt = loginAttempts.get(req.ip);
  if (attempt && attempt.until > now && attempt.count >= 8) {
    return res.status(429).json({ error: "Too many sign-in attempts. Please wait 15 minutes." });
  }

  try {
    const { rows } = await pool.query("SELECT id, email, password_hash FROM admins WHERE email = $1", [email]);
    const admin = rows[0];
    let passwordMatches = false;
    if (admin && password) {
      const [saltHex, hashHex] = admin.password_hash.split(":");
      const expected = Buffer.from(hashHex, "hex");
      const actual = Buffer.from(await scrypt(password, Buffer.from(saltHex, "hex"), expected.length));
      passwordMatches = actual.length === expected.length && timingSafeEqual(actual, expected);
    }
    if (!admin || !passwordMatches) {
      const current = attempt && attempt.until > now ? attempt : { count: 0, until: now + 15 * 60 * 1000 };
      current.count += 1;
      loginAttempts.set(req.ip, current);
      return res.status(401).json({ error: "Email or password is incorrect." });
    }

    loginAttempts.delete(req.ip);
    const token = randomBytes(32).toString("base64url");
    await pool.query(
      "INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES ($1, $2, $3)",
      [hashToken(token), admin.id, new Date(now + sessionDurationMs)],
    );
    res.cookie(sessionCookie, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: sessionDurationMs,
    });
    res.json({ email: admin.email });
  } catch (error) {
    next(error);
  }
});

app.get("/api/admin/me", requireAdmin, (req, res) => res.json({ email: req.admin.email }));

app.post("/api/admin/logout", requireAdmin, async (req, res, next) => {
  try {
    await pool.query("DELETE FROM admin_sessions WHERE token_hash = $1", [hashToken(readCookie(req, sessionCookie))]);
    res.clearCookie(sessionCookie, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!allowedImageTypes.has(file.mimetype)) {
      return callback(new Error("Only JPEG, PNG, and WebP images are allowed."));
    }
    callback(null, true);
  },
});

app.post("/api/admin/upload", requireAdmin, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Choose an image to upload." });
    const extension = allowedImageTypes.get(req.file.mimetype);
    const signatureMatches = req.file.mimetype === "image/jpeg"
      ? req.file.buffer[0] === 0xff && req.file.buffer[1] === 0xd8 && req.file.buffer[2] === 0xff
      : req.file.mimetype === "image/png"
        ? req.file.buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
        : req.file.buffer.toString("ascii", 0, 4) === "RIFF"
          && req.file.buffer.toString("ascii", 8, 12) === "WEBP";
    if (!signatureMatches) return res.status(400).json({ error: "The selected file is not a valid image." });
    const imageName = `${randomBytes(16).toString("hex")}${extension}`;
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, imageName), req.file.buffer, { flag: "wx" });
    res.status(201).json({ image_url: `/uploads/${imageName}` });
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/events", requireAdmin, async (req, res, next) => {
  const event = validateEvent(req.body);
  if (!event) return res.status(400).json({ error: "Enter a title, valid dates, and a valid uploaded poster." });
  try {
    const { rows } = await pool.query(
      `INSERT INTO events (title, description, location, starts_at, ends_at, poster_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, title, description, location, starts_at, ends_at, poster_url`,
      [event.title, event.description, event.location, event.startsAt, event.endsAt, event.posterUrl],
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.put("/api/admin/events/:id", requireAdmin, async (req, res, next) => {
  const event = validateEvent(req.body);
  if (!event) return res.status(400).json({ error: "Enter a title, valid dates, and a valid uploaded poster." });
  try {
    const { rows } = await pool.query(
      `UPDATE events SET title = $1, description = $2, location = $3, starts_at = $4,
       ends_at = $5, poster_url = $6, updated_at = NOW()
       WHERE id = $7
       RETURNING id, title, description, location, starts_at, ends_at, poster_url`,
      [event.title, event.description, event.location, event.startsAt, event.endsAt, event.posterUrl, req.params.id],
    );
    if (!rows[0]) return res.status(404).json({ error: "Event not found." });
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/admin/events/:id", requireAdmin, async (req, res, next) => {
  try {
    const { rows } = await pool.query("DELETE FROM events WHERE id = $1 RETURNING poster_url", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Event not found." });
    await removeUpload(rows[0].poster_url);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/gallery", requireAdmin, async (req, res, next) => {
  const { image_url: imageUrl, alt_text: altText } = req.body || {};
  if (!isValidUploadUrl(imageUrl) || typeof altText !== "string" || !altText.trim() || altText.length > 240) {
    return res.status(400).json({ error: "Upload an image and provide a short description." });
  }
  try {
    const { rows } = await pool.query(
      "INSERT INTO gallery_images (image_url, alt_text) VALUES ($1, $2) RETURNING id, image_url, alt_text",
      [imageUrl, altText.trim()],
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/admin/gallery/:id", requireAdmin, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "DELETE FROM gallery_images WHERE id = $1 RETURNING image_url",
      [req.params.id],
    );
    if (!rows[0]) return res.status(404).json({ error: "Gallery image not found." });
    await removeUpload(rows[0].image_url);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

app.use(express.static(clientBuildDir, { index: false }));
app.use((req, res, next) => {
  if (req.path === "/api" || req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API endpoint not found." });
  }
  if (req.method !== "GET") return next();
  res.sendFile(join(clientBuildDir, "index.html"), (error) => {
    if (error) next(error);
  });
});

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Image must be 8 MB or smaller."
      : "Could not upload this image.";
    return res.status(400).json({ error: message });
  }
  if (error.message === "Only JPEG, PNG, and WebP images are allowed.") {
    return res.status(400).json({ error: error.message });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  if (error.status === 404) return res.status(404).json({ error: "File not found." });
  console.error(error);
  res.status(500).json({ error: "The server could not complete the request." });
});

async function start() {
  await pool.query(await readFile(new URL("./db/schema.sql", import.meta.url), "utf8"));
  await mkdir(uploadDir, { recursive: true });
  app.listen(port, () => console.log(`Parish API listening on port ${port}.`));
}

start().catch((error) => {
  console.error("Could not start the parish API:", error.message);
  process.exitCode = 1;
});
