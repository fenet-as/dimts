const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");
const env = require("../src/config/env");

/**
 * Seeds optional admin and coordinator staff accounts from environment variables.
 * Never creates hardcoded demo accounts; skips any account whose email or password is unset.
 */
async function seedConfiguredStaff(client) {
  const { adminEmail, adminPassword, adminName, coordinatorEmail, coordinatorPassword, coordinatorName } =
    env.staffBootstrap;

  const accounts = [
    { role: "admin", email: adminEmail, password: adminPassword, fullName: adminName },
    { role: "coordinator", email: coordinatorEmail, password: coordinatorPassword, fullName: coordinatorName },
  ];

  for (const account of accounts) {
    if (!account.email || !account.password) continue;

    const existing = await client.query(
      "SELECT id FROM staff_users WHERE LOWER(email) = $1 LIMIT 1",
      [account.email]
    );
    if (existing.rows.length > 0) continue;

    const passwordHash = await bcrypt.hash(account.password, 10);
    await client.query(
      `INSERT INTO staff_users (full_name, email, password_hash, role, organization_id)
       VALUES ($1, $2, $3, $4, NULL)
       ON CONFLICT (email) DO NOTHING`,
      [account.fullName || account.role, account.email, passwordHash, account.role]
    );
  }
}

/**
 * Initializes fresh cloud or local databases without touching existing data,
 * and ensures any env-configured admin/coordinator accounts exist.
 */
async function ensureDatabaseReady() {
  const check = await pool.query(`SELECT to_regclass('public.areas') AS tbl`);
  const client = await pool.connect();
  try {
    if (!check.rows[0].tbl) {
      const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
      const seedSql = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8");

      console.log("Fresh database detected — applying schema and reference data...");
      await client.query(schemaSql);
      await client.query(seedSql);
      console.log("Database schema and reference data ready.");
    }

    await seedConfiguredStaff(client);
  } finally {
    client.release();
  }
}

module.exports = { ensureDatabaseReady, seedConfiguredStaff };
