const pool = require("../config/db");
const { writeAuditLog } = require("../services/audit");

async function listOrganizations(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         o.id,
         o.name,
         o.name_am,
         o.description,
         o.contact_phone,
         (o.verification_status = 'verified') AS verified,
         o.verification_status AS "verificationStatus",
         o.is_available AS active,
         ARRAY(SELECT os.service_type FROM organization_services os WHERE os.organization_id = o.id) AS services
       FROM organizations o
       ORDER BY (o.verification_status = 'pending') DESC, o.created_at DESC`
    );
    return res.status(200).json(result.rows);
  } catch (err) {
    return next(err);
  }
}

async function verifyOrganization(req, res, next) {
  const approved = Boolean(req.body?.approved);
  const nextStatus = approved ? "verified" : "rejected";

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `UPDATE organizations
       SET verification_status = $2,
           verified_at = CASE WHEN $3 THEN NOW() ELSE NULL END,
           is_available = $3,
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, name, (verification_status = 'verified') AS verified, is_available AS active`,
      [req.params.id, nextStatus, approved]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Organization not found" } });
    }

    await writeAuditLog(client, {
      actorId: req.staff.id,
      actorRole: req.staff.role,
      actorLabel: req.staff.email,
      action: approved ? "ORG_APPROVED" : "ORG_REJECTED",
      targetType: "organization",
      targetId: req.params.id,
    });

    await client.query("COMMIT");
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    return next(err);
  } finally {
    client.release();
  }
}

async function getAuditLogs(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, actor_role AS "actorRole", actor_label AS "actorLabel",
              action, target_type AS "targetType", target_id AS "targetId",
              created_at AS "createdAt"
       FROM audit_logs
       ORDER BY created_at DESC
       LIMIT 100`
    );
    return res.status(200).json(result.rows);
  } catch (err) {
    return next(err);
  }
}

module.exports = { listOrganizations, verifyOrganization, getAuditLogs };
