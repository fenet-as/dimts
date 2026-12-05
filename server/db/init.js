const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const pool = require("../src/config/db");

async function initDb() {
  const schemaPath = path.join(__dirname, "schema.sql");
  const seedPath = path.join(__dirname, "seed.sql");

  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  const seedSql = fs.readFileSync(seedPath, "utf8");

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

    console.log("Applying seed.sql...");
    await client.query(seedSql);

    console.log("Seeding synthetic staff accounts and demo case...");
    const demoPassHash = await bcrypt.hash("demo", 10);
    const orgA = await client.query(
      "SELECT id FROM organizations WHERE name = 'Demo Clinic A (Synthetic)' LIMIT 1"
    );
    const orgB = await client.query(
      "SELECT id FROM organizations WHERE name = 'Demo Legal Aid B (Synthetic)' LIMIT 1"
    );

    await client.query(
      `INSERT INTO staff_users (full_name, email, password_hash, role, organization_id)
       VALUES
        ('Clinic A Staff (Synthetic)', 'org1@demo.example', $1, 'org_staff', $2),
        ('Legal Aid B Staff (Synthetic)', 'org2@demo.example', $1, 'org_staff', $3),
        ('Referral Coordinator (Synthetic)', 'coordinator@demo.example', $1, 'coordinator', NULL),
        ('Platform Admin (Synthetic)', 'admin@demo.example', $1, 'admin', NULL)`,
      [demoPassHash, orgA.rows[0].id, orgB.rows[0].id]
    );

    // Pre-seeded demo survivor case K7M2-X9QD-4T / PIN 482916
    const pinHash1 = await bcrypt.hash("482916", 10);
    const pinHash2 = await bcrypt.hash("112233", 10);
    const bole = await client.query("SELECT id FROM areas WHERE name = 'Bole' LIMIT 1");
    const akaky = await client.query("SELECT id FROM areas WHERE name = 'Akaky Kaliti' LIMIT 1");
    const catPhys = await client.query("SELECT id FROM incident_categories WHERE code = 'physical' LIMIT 1");
    const catPref = await client.query("SELECT id FROM incident_categories WHERE code = 'prefer_not_to_say' LIMIT 1");
    const coord = await client.query("SELECT id FROM staff_users WHERE email = 'coordinator@demo.example' LIMIT 1");

    const rep1 = await client.query(
      `INSERT INTO reports (case_code, pin_hash, category_id, area_id, description, language, status)
       VALUES ('K7M2-X9QD-4T', $1, $2, $3, 'Looking for a quiet morning appointment if possible.', 'am', 'matched')
       RETURNING id`,
      [pinHash1, catPhys.rows[0].id, bole.rows[0].id]
    );

    await client.query(
      `INSERT INTO report_support_needs (report_id, service_type)
       VALUES ($1, 'medical'), ($1, 'legal')`,
      [rep1.rows[0].id]
    );

    const ref1 = await client.query(
      `INSERT INTO referrals (report_id, organization_id, service_type, status)
       VALUES ($1, $2, 'medical', 'accepted')
       RETURNING id`,
      [rep1.rows[0].id, orgA.rows[0].id]
    );

    await client.query(
      `INSERT INTO consents (referral_id, share_category, share_description, share_images, share_area, share_contact)
       VALUES ($1, FALSE, TRUE, FALSE, TRUE, FALSE)`,
      [ref1.rows[0].id]
    );

    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, from_status, to_status, note)
       VALUES
        ($1, 'survivor', 'pending_consent', 'sent', 'Consent granted for selected fields'),
        ($1, 'org_staff', 'sent', 'accepted', 'Morning intake slot available Monday–Saturday 08:30–11:30.')`,
      [ref1.rows[0].id]
    );

    const ref2 = await client.query(
      `INSERT INTO referrals (report_id, organization_id, service_type, status, created_by_coordinator)
       VALUES ($1, $2, 'legal', 'pending_consent', $3)
       RETURNING id`,
      [rep1.rows[0].id, orgB.rows[0].id, coord.rows[0].id]
    );

    await client.query(
      `INSERT INTO referral_events (referral_id, actor_type, actor_id, from_status, to_status, note)
       VALUES ($1, 'coordinator', $2, NULL, 'pending_consent', 'Proposed by coordinator; waiting for survivor consent')`,
      [ref2.rows[0].id, coord.rows[0].id]
    );

    // Second demo case in coordinator queue (Akaky Kaliti missing medical & shelter)
    const rep2 = await client.query(
      `INSERT INTO reports (case_code, pin_hash, category_id, area_id, description, language, status)
       VALUES ('P4N8-W3VR-9H', $1, $2, $3, NULL, 'am', 'in_coordinator_queue')
       RETURNING id`,
      [pinHash2, catPref.rows[0].id, akaky.rows[0].id]
    );

    await client.query(
      `INSERT INTO report_support_needs (report_id, service_type)
       VALUES ($1, 'medical'), ($1, 'shelter')`,
      [rep2.rows[0].id]
    );

    await client.query(
      `INSERT INTO coordinator_queue (report_id, reason, assigned_to, state)
       VALUES ($1, 'No medical or shelter match in Akaky Kaliti', $2, 'open')`,
      [rep2.rows[0].id, coord.rows[0].id]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_role, actor_label, action, target_type, target_id)
       VALUES
        ('admin', 'admin@demo.example', 'ORG_VERIFIED', 'organization', $1::text),
        ('org_staff', 'org1@demo.example', 'REFERRAL_DETAIL_READ', 'referral', $2::text)`,
      [orgA.rows[0].id, ref1.rows[0].id]
    );

    console.log("Database initialized and seeded successfully.");
  } finally {
    client.release();
    await pool.end();
  }
}

initDb().catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
