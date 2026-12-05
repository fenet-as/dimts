const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");
const env = require("../src/config/env");

async function seedDemoUsersAndCase(client) {
  const demoPassHash = await bcrypt.hash("demo", 10);
  const orgA = await client.query(
    "SELECT id FROM organizations WHERE name = 'Demo Clinic A (Synthetic)' LIMIT 1"
  );
  const orgB = await client.query(
    "SELECT id FROM organizations WHERE name = 'Demo Legal Aid B (Synthetic)' LIMIT 1"
  );
  if (orgA.rows.length === 0 || orgB.rows.length === 0) return;

  await client.query(
    `INSERT INTO staff_users (full_name, email, password_hash, role, organization_id)
     VALUES
      ('Clinic A Staff (Synthetic)', 'org1@demo.example', $1, 'org_staff', $2),
      ('Legal Aid B Staff (Synthetic)', 'org2@demo.example', $1, 'org_staff', $3),
      ('Referral Coordinator (Synthetic)', 'coordinator@demo.example', $1, 'coordinator', NULL),
      ('Platform Admin (Synthetic)', 'admin@demo.example', $1, 'admin', NULL)
     ON CONFLICT (email) DO NOTHING`,
    [demoPassHash, orgA.rows[0].id, orgB.rows[0].id]
  );

  const existingDemo = await client.query(
    `SELECT id FROM reports WHERE case_code = 'K7M2-X9QD-4T' LIMIT 1`
  );
  if (existingDemo.rows.length > 0) {
    await client.query(
      `UPDATE reports SET failed_pin_attempts = 0, locked_until = NULL WHERE case_code = 'K7M2-X9QD-4T'`
    );
    return;
  }

  const pinHash1 = await bcrypt.hash("482916", 10);
  const pinHash2 = await bcrypt.hash("112233", 10);
  const bole = await client.query("SELECT id FROM areas WHERE name = 'Bole' LIMIT 1");
  const akaky = await client.query("SELECT id FROM areas WHERE name = 'Akaky Kaliti' LIMIT 1");
  const catPhys = await client.query("SELECT id FROM incident_categories WHERE code = 'physical' LIMIT 1");
  const catPref = await client.query("SELECT id FROM incident_categories WHERE code = 'prefer_not_to_say' LIMIT 1");
  const coord = await client.query("SELECT id FROM staff_users WHERE email = 'coordinator@demo.example' LIMIT 1");
  if (!bole.rows[0] || !akaky.rows[0] || !catPhys.rows[0] || !catPref.rows[0] || !coord.rows[0]) return;

  const rep1 = await client.query(
    `INSERT INTO reports (case_code, pin_hash, category_id, area_id, description, language, status)
     VALUES ('K7M2-X9QD-4T', $1, $2, $3, 'Looking for a quiet morning appointment if possible.', 'am', 'matched')
     ON CONFLICT (case_code) DO NOTHING
     RETURNING id`,
    [pinHash1, catPhys.rows[0].id, bole.rows[0].id]
  );
  if (rep1.rows.length === 0) return;

  await client.query(
    `INSERT INTO report_support_needs (report_id, service_type)
     VALUES ($1, 'medical'), ($1, 'legal')
     ON CONFLICT DO NOTHING`,
    [rep1.rows[0].id]
  );

  const ref1 = await client.query(
    `INSERT INTO referrals (report_id, organization_id, service_type, status)
     VALUES ($1, $2, 'medical', 'accepted')
     ON CONFLICT (report_id, organization_id, service_type) DO NOTHING
     RETURNING id`,
    [rep1.rows[0].id, orgA.rows[0].id]
  );

  if (ref1.rows.length > 0) {
    await client.query(
      `INSERT INTO consents (referral_id, share_category, share_description, share_images, share_area, share_contact)
       VALUES ($1, FALSE, TRUE, FALSE, TRUE, FALSE)
       ON CONFLICT (referral_id) DO NOTHING`,
      [ref1.rows[0].id]
    );

    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, from_status, to_status, note)
       VALUES
        ($1, 'survivor', 'pending_consent', 'sent', 'Consent granted for selected fields'),
        ($1, 'org_staff', 'sent', 'accepted', 'Morning intake slot available Monday–Saturday 08:30–11:30.')`,
      [ref1.rows[0].id]
    );
  }

  const ref2 = await client.query(
    `INSERT INTO referrals (report_id, organization_id, service_type, status, created_by_coordinator)
     VALUES ($1, $2, 'legal', 'pending_consent', $3)
     ON CONFLICT (report_id, organization_id, service_type) DO NOTHING
     RETURNING id`,
    [rep1.rows[0].id, orgB.rows[0].id, coord.rows[0].id]
  );

  if (ref2.rows.length > 0) {
    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, actor_id, from_status, to_status, note)
       VALUES ($1, 'coordinator', $2, NULL, 'pending_consent', 'Proposed by coordinator; waiting for survivor consent')`,
      [ref2.rows[0].id, coord.rows[0].id]
    );
  }

  const rep2 = await client.query(
    `INSERT INTO reports (case_code, pin_hash, category_id, area_id, description, language, status)
     VALUES ('P4N8-W3VR-9H', $1, $2, $3, NULL, 'am', 'in_coordinator_queue')
     ON CONFLICT (case_code) DO NOTHING
     RETURNING id`,
    [pinHash2, catPref.rows[0].id, akaky.rows[0].id]
  );

  if (rep2.rows.length > 0) {
    await client.query(
      `INSERT INTO report_support_needs (report_id, service_type)
       VALUES ($1, 'medical'), ($1, 'shelter')
       ON CONFLICT DO NOTHING`,
      [rep2.rows[0].id]
    );

    await client.query(
      `INSERT INTO coordinator_queue (report_id, reason, assigned_to, state)
       VALUES ($1, 'No medical or shelter match in Akaky Kaliti', $2, 'open')
       ON CONFLICT (report_id) DO NOTHING`,
      [rep2.rows[0].id, coord.rows[0].id]
    );
  }

  if (ref1.rows.length > 0) {
    await client.query(
      `INSERT INTO audit_logs (actor_role, actor_label, action, target_type, target_id)
       VALUES
        ('admin', 'admin@demo.example', 'ORG_VERIFIED', 'organization', $1::text),
        ('org_staff', 'org1@demo.example', 'REFERRAL_DETAIL_READ', 'referral', $2::text)`,
      [orgA.rows[0].id, ref1.rows[0].id]
    );
  }
}

/**
 * Seeds optional env-configured admin/coordinator accounts alongside demo fixtures.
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
 * Safe idempotent bootstrap for fresh or empty cloud/local databases.
 * Never drops existing tables; seeds synthetic demo orgs/users if missing.
 */
async function ensureDatabaseReady() {
  const check = await pool.query(`SELECT to_regclass('public.areas') AS tbl`);
  const client = await pool.connect();
  try {
    if (!check.rows[0].tbl) {
      const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
      console.log("Fresh database detected — applying schema...");
      await client.query(schemaSql);
    }

    const demoOrg = await client.query(
      "SELECT id FROM organizations WHERE name = 'Demo Clinic A (Synthetic)' LIMIT 1"
    );
    if (demoOrg.rows.length === 0) {
      const seedSql = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8");
      console.log("Seeding reference and synthetic demo data...");
      await client.query(seedSql);
    }

    await seedDemoUsersAndCase(client);
    await seedConfiguredStaff(client);
  } finally {
    client.release();
  }
}

module.exports = { ensureDatabaseReady, seedDemoUsersAndCase, seedConfiguredStaff };
