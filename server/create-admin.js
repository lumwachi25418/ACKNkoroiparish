import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import pg from "pg";
import { promisify } from "node:util";
import { randomBytes, scrypt as scryptCallback } from "node:crypto";

const scrypt = promisify(scryptCallback);
const envPath = new URL("../.env", import.meta.url);
if (existsSync(envPath)) process.loadEnvFile(envPath);

async function main() {
  const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Set DATABASE_URL, ADMIN_EMAIL, and ADMIN_PASSWORD before creating an admin.");
  }
  if (ADMIN_PASSWORD.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  }

  const pool = new pg.Pool({ connectionString: DATABASE_URL });
  try {
    await pool.query(await readFile(new URL("./db/schema.sql", import.meta.url), "utf8"));
    const salt = randomBytes(16);
    const hash = await scrypt(ADMIN_PASSWORD, salt, 64);
    const passwordHash = `${salt.toString("hex")}:${Buffer.from(hash).toString("hex")}`;
    await pool.query(
      `INSERT INTO admins (email, password_hash)
       VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [ADMIN_EMAIL.trim().toLowerCase(), passwordHash],
    );
    console.log(`Admin account ready for ${ADMIN_EMAIL.trim().toLowerCase()}.`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Could not create admin account:", error.message);
  process.exitCode = 1;
});
