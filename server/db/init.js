const fs = require("fs");
const path = require("path");
const pool = require("../src/config/db");
const { seedConfiguredStaff } = require("./bootstrap");

async function initDb() {
  const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  const seedSql = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8");

  const client = await pool.connect();
  try {
    console.log("Resetting and applying schema.sql...");
    await client.query(`
      DROP TABLE IF EXISTS
        audit_logs,
        coordinator_queue,
        referral_events,
        consents,
        referrals,
        report_images,
        report_support_needs,
        reports,
        staff_users,
        organization_areas,
        organization_services,
        organizations,
        incident_categories,
        areas
      CASCADE;
    `);
    await client.query(schemaSql);

    console.log("Applying reference data (seed.sql)...");
    await client.query(seedSql);

    await seedConfiguredStaff(client);

    console.log("Database initialized cleanly.");
  } finally {
    client.release();
    await pool.end();
  }
}

initDb().catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
